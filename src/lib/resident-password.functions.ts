import { createServerFn } from "@tanstack/react-start";
import { getRequestHeader, setResponseHeader } from "@tanstack/react-start/server";
import { z } from "zod";
import { residentCredentials, residentLoginIdentifier, GENERIC_RESET_MESSAGE, trustedRecoveryUrl, verifiedRecoveryClaims } from "./resident-password";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { residentDecision } from "./resident-signin";

async function prepare(username: string, action: "login" | "reset") {
  const { prepareResidentAccount } = await import("./resident-password.server");
  return prepareResidentAccount(username, action, getRequestHeader("cf-connecting-ip") ?? "shared-preview");
}

export const signInResidentPassword = createServerFn({ method: "POST" })
  .inputValidator((d: unknown) => residentCredentials.parse(d))
  .handler(async ({ data }) => {
    setResponseHeader("Cache-Control", "no-store");
    const { signInResidentWithPassword } = await import("./resident-password.server");
    return signInResidentWithPassword(data, getRequestHeader("cf-connecting-ip") ?? "shared-preview");
  });

export const resetResidentPassword = createServerFn({ method: "POST" })
  .inputValidator((d: unknown) => z.object({ username: residentLoginIdentifier }).parse(d))
  .handler(async ({ data }) => {
    setResponseHeader("Cache-Control", "no-store");
    const account = await prepare(data.username, "reset");
    if (account.email && residentDecision({ profile: account.profile, roles: account.roles }).ok) {
      // Never let untrusted input choose the email or redirect destination.
      await account.supabaseAdmin.auth.resetPasswordForEmail(account.email, { redirectTo: trustedRecoveryUrl(getRequestHeader("origin")) });
    }
    return { message: GENERIC_RESET_MESSAGE };
  });

export const completePasswordRecovery = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => z.object({ password: z.string().min(6).max(72) }).parse(d))
  .handler(async ({ data, context }) => {
    setResponseHeader("Cache-Control", "no-store");
    if (!verifiedRecoveryClaims(context.claims)) throw new Error("This reset link is invalid or has expired. Request a new one.");
    const url = process.env["SUPABASE_URL"];
    const key = process.env["SUPABASE_PUBLISHABLE_KEY"];
    const bearer = getRequestHeader("authorization");
    if (!url || !key || !bearer) throw new Error("Password recovery is unavailable. Please try again later.");
    // The middleware client has a bearer header but no persisted Auth session;
    // update the verified recovery user through Auth, never the admin client.
    const response = await fetch(`${url}/auth/v1/user`, { method: "PUT", headers: { apikey: key, Authorization: bearer, "Content-Type": "application/json" }, body: JSON.stringify({ password: data.password }) });
    if (!response.ok) throw new Error("Could not update your password. Request a fresh reset link and try again.");
    return { ok: true };
  });