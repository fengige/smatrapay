// The resident's sign-in on this phone. The session lives in memory only, so nothing personal is stored on the device.
import { useSyncExternalStore } from "react";

import { ApiError, residentSignIn, residentSignOut } from "./api.gen";

type Session = { accessToken: string; expiresAt: number | null };

let session: Session | null = null;
const listeners = new Set<() => void>();

function set(next: Session | null) {
  session = next;
  listeners.forEach((listener) => listener());
}

/** The token every backend call carries, or null once it has lapsed. */
export function currentAccessToken(): string | null {
  if (session?.expiresAt && session.expiresAt * 1000 <= Date.now()) set(null);
  return session?.accessToken ?? null;
}

export function useSignedIn(): boolean {
  return useSyncExternalStore(
    (listener) => { listeners.add(listener); return () => listeners.delete(listener); },
    () => session !== null,
    () => false,
  );
}

/** Resolves with `codeRequired` when the account also needs its authenticator code. */
export async function signIn(username: string, password: string, code?: string): Promise<{ codeRequired: boolean }> {
  const result = await residentSignIn(code ? { username, password, code } : { username, password });
  if (result.codeRequired || !result.accessToken) return { codeRequired: true };
  set({ accessToken: result.accessToken, expiresAt: result.expiresAt });
  return { codeRequired: false };
}

export async function signOut(): Promise<void> {
  try { await residentSignOut(); } catch { /* the phone forgets the session either way */ }
  set(null);
}

/** A refused token means the session ended elsewhere: return to sign-in. */
export function endSessionIfRefused(error: unknown): boolean {
  if (error instanceof ApiError && error.status === 401) { set(null); return true; }
  return false;
}
