// Resident password sign-in shared by the web portal's server function and the phone app's sign-in operation.
import { createClient } from "@supabase/supabase-js";
import { residentIdentifierLookup, normalizeUsername, GENERIC_LOGIN_ERROR } from "./resident-password";
import { residentDecision } from "./resident-signin";

export async function prepareResidentAccount(username: string, action: "login" | "reset", ip: string) {
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const hash = async (value: string) => Array.from(new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(value)))).map((b) => b.toString(16).padStart(2, "0")).join("");
  for (const [key, limit] of [[`${action}:account:${username}`, action === "login" ? 10 : 3], [`${action}:ip:${ip}`, action === "login" ? 50 : 10]] as const) {
    const { data, error } = await supabaseAdmin.rpc("consume_resident_auth_limit", { p_key: await hash(key), p_limit: limit, p_window: 900 });
    if (error) throw new Error("Authentication service unavailable. Please try again later.");
    if (!data) throw new Error("Too many attempts. Please try again in 15 minutes.");
  }
  const lookup = residentIdentifierLookup(username);
  const { data: candidates, error } = await supabaseAdmin.from("users").select("id, status, username").ilike(lookup.column, lookup.value).limit(10);
  if (error) throw new Error("Authentication service unavailable. Please try again later.");
  // Several profiles may share a contact email; only the one whose Auth email matches can sign in.
  const matches: { profile: { id: string; status: string | null; username: string | null }; email: string | null }[] = [];
  for (const candidate of candidates ?? []) {
    const auth = await supabaseAdmin.auth.admin.getUserById(candidate.id);
    if (auth.error) throw new Error("Authentication service unavailable. Please try again later.");
    const email = auth.data.user?.email ?? null;
    if (lookup.column !== "email" || normalizeUsername(email ?? "") === username) matches.push({ profile: candidate, email });
  }
  if (matches.length !== 1) return { supabaseAdmin, profile: null, email: null, roles: [] as string[] };
  const { profile, email } = matches[0]!;
  const roles = await supabaseAdmin.from("user_roles").select("role").eq("user_id", profile.id);
  if (roles.error) throw new Error("Authentication service unavailable. Please try again later.");
  const auth = { data: { user: { email } } };
  // A stale profile email must never become an alias for a different Auth email.
  if (lookup.column === "email" && normalizeUsername(auth.data.user?.email ?? "") !== username) {
    return { supabaseAdmin, profile: null, email: null, roles: [] as string[] };
  }
  return { supabaseAdmin, profile, email: auth.data.user?.email ?? null, roles: (roles.data ?? []).map((r) => r.role) as string[] };
}

export async function signInResidentWithPassword(data: { username: string; password: string }, ip: string) {
    const account = await prepareResidentAccount(data.username, "login", ip);
    const key = process.env["SUPABASE_PUBLISHABLE_KEY"];
    const url = process.env["SUPABASE_URL"];
    if (!key || !url) throw new Error("Authentication service unavailable. Please try again later.");
    const client = createClient(url, key, {
      auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
      global: { fetch: (input, init) => { const headers = new Headers(init?.headers); if (key.startsWith("sb_") && headers.get("Authorization") === `Bearer ${key}`) headers.delete("Authorization"); headers.set("apikey", key); return fetch(input, { ...init, headers }); } },
    });
    const { data: signed, error } = await client.auth.signInWithPassword({ email: account.email ?? "unavailable-resident@invalid.example", password: data.password });
    if (error || !signed.session || !signed.user || signed.user.id !== account.profile?.id) {
      if (signed.session) await client.auth.signOut();
      throw new Error(error?.status && error.status >= 500 ? "Authentication service unavailable. Please try again later." : GENERIC_LOGIN_ERROR);
    }
    const decision = residentDecision({ profile: account.profile, roles: account.roles });
    if (!decision.ok) { await client.auth.signOut(); throw new Error(GENERIC_LOGIN_ERROR); }
    return { access_token: signed.session.access_token, refresh_token: signed.session.refresh_token };
}
