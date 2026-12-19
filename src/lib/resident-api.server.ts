// Runs a phone-app operation under the same resident security rules as the web portal's server functions.
import { apiError } from "./api-route";

/** Applies resident Google/second-factor checks to the caller's token, then answers plain errors as readable refusals. */
export async function asResident<T>(request: Request, run: () => Promise<T>): Promise<T> {
  const bearer = request.headers.get("Authorization") ?? "";
  try {
    const { assertResidentAssurance } = await import("./resident-assurance.server");
    await assertResidentAssurance(bearer, false);
  } catch (error) {
    throw apiError(401, error instanceof Error ? error.message : "Sign in again.");
  }
  try {
    return await run();
  } catch (error) {
    if (error instanceof Error && error.constructor === Error) {
      const denied = /Resident access required|active linked resident/.test(error.message);
      throw apiError(denied ? 403 : 400, error.message.slice(0, 200));
    }
    throw error;
  }
}

const authHeaders = (key: string, token: string) => ({ apikey: key, Authorization: `Bearer ${token}`, "Content-Type": "application/json" });

/**
 * Password sign-in for the phone app. An account with a verified authenticator gets tokens only after its code
 * is checked by the sign-in service, so the phone never holds a session below the portal's required assurance.
 */
export async function signInResidentForApp(input: { username: string; password: string; code?: string | undefined }, ip: string) {
  const { residentCredentials, GENERIC_LOGIN_ERROR } = await import("./resident-password");
  const parsed = residentCredentials.safeParse({ username: input.username, password: input.password });
  if (!parsed.success) throw apiError(401, GENERIC_LOGIN_ERROR);
  const { signInResidentWithPassword } = await import("./resident-password.server");
  let session: { access_token: string; refresh_token: string };
  try {
    session = await signInResidentWithPassword(parsed.data, ip);
  } catch (error) {
    const message = error instanceof Error ? error.message : GENERIC_LOGIN_ERROR;
    throw apiError(/Too many/.test(message) ? 429 : /unavailable/.test(message) ? 503 : 401, message);
  }
  const url = process.env["SUPABASE_URL"]; const key = process.env["SUPABASE_PUBLISHABLE_KEY"];
  if (!url || !key) throw apiError(503, "Authentication service unavailable. Please try again later.");
  const me = await fetch(`${url}/auth/v1/user`, { headers: authHeaders(key, session.access_token) });
  if (!me.ok) throw apiError(503, "Authentication service unavailable. Please try again later.");
  const user = (await me.json()) as { factors?: { id: string; status: string; factor_type: string }[] };
  const factor = (user.factors ?? []).find((f) => f.status === "verified" && f.factor_type === "totp");
  const done = (access: string, refresh: string) => ({ codeRequired: false, accessToken: access, refreshToken: refresh, expiresAt: tokenExpiry(access) });
  if (!factor) return done(session.access_token, session.refresh_token);
  if (!input.code) {
    await fetch(`${url}/auth/v1/logout?scope=local`, { method: "POST", headers: authHeaders(key, session.access_token) });
    return { codeRequired: true, accessToken: null, refreshToken: null, expiresAt: null };
  }
  const challenge = await fetch(`${url}/auth/v1/factors/${factor.id}/challenge`, { method: "POST", headers: authHeaders(key, session.access_token) });
  const challengeBody = (await challenge.json().catch(() => null)) as { id?: string } | null;
  const verify = challenge.ok && challengeBody?.id
    ? await fetch(`${url}/auth/v1/factors/${factor.id}/verify`, { method: "POST", headers: authHeaders(key, session.access_token), body: JSON.stringify({ challenge_id: challengeBody.id, code: input.code }) })
    : null;
  const verified = verify?.ok ? ((await verify.json()) as { access_token?: string; refresh_token?: string }) : null;
  if (!verified?.access_token || !verified.refresh_token) {
    await fetch(`${url}/auth/v1/logout?scope=local`, { method: "POST", headers: authHeaders(key, session.access_token) });
    throw apiError(401, "That authenticator code is not correct. Try again.");
  }
  return done(verified.access_token, verified.refresh_token);
}

function tokenExpiry(token: string): number | null {
  try {
    const payload = JSON.parse(atob((token.split(".")[1] ?? "").replaceAll("-", "+").replaceAll("_", "/"))) as { exp?: number };
    return typeof payload.exp === "number" ? payload.exp : null;
  } catch { return null; }
}

/** Ends the phone's session at the sign-in service. */
export async function signOutResidentApp(request: Request) {
  const url = process.env["SUPABASE_URL"]; const key = process.env["SUPABASE_PUBLISHABLE_KEY"];
  const bearer = request.headers.get("Authorization");
  if (url && key && bearer) await fetch(`${url}/auth/v1/logout?scope=local`, { method: "POST", headers: { apikey: key, Authorization: bearer } });
}
