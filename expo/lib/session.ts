// The resident's sign-in on this phone. Sign-in goes through the resident operation (private username lookup,
// limits, authenticator code); the session it returns is kept, encrypted, by the phone's auth client and renewed
// there, so the app reopens signed in. Only the session is kept on the device, never account or payment data.
import { useSyncExternalStore } from "react";

import { supabase } from "../integrations/supabase/client";
import { ApiError, residentSignIn } from "./api.gen";

/** null until the saved session has been read at launch. */
let signedIn: boolean | null = null;
let started = false;
const listeners = new Set<() => void>();

function set(next: boolean) {
  if (signedIn === next) return;
  signedIn = next;
  listeners.forEach((listener) => listener());
}

function start() {
  if (started) return;
  started = true;
  supabase.auth.onAuthStateChange((_event, session) => set(session !== null));
  supabase.auth.getSession().then(({ data }) => { if (signedIn === null) set(data.session !== null); }, () => set(false));
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  start();
  return () => { listeners.delete(listener); };
}

/** True or false once the saved sign-in has been read; null while the app is still reading it. */
export function useSignedIn(): boolean | null {
  return useSyncExternalStore(subscribe, () => signedIn, () => null);
}

/** Resolves with `codeRequired` when the account also needs its authenticator code. */
export async function signIn(username: string, password: string, code?: string): Promise<{ codeRequired: boolean }> {
  const result = await residentSignIn(code ? { username, password, code } : { username, password });
  if (result.codeRequired || !result.accessToken || !result.refreshToken) return { codeRequired: true };
  const { error } = await supabase.auth.setSession({ access_token: result.accessToken, refresh_token: result.refreshToken });
  if (error) throw error;
  return { codeRequired: false };
}

/** Ends the session at the sign-in service and forgets it on this phone; throws when the service can't be reached. */
export async function signOut(): Promise<void> {
  const { error } = await supabase.auth.signOut({ scope: "local" });
  if (error) throw error;
}

/** A refused token means the session ended elsewhere: forget it and return to sign-in. */
export function endSessionIfRefused(error: unknown): boolean {
  if (!(error instanceof ApiError && error.status === 401)) return false;
  set(false);
  void supabase.auth.signOut({ scope: "local" }).catch(() => undefined);
  return true;
}
