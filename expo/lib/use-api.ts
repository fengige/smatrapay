import { useFocusEffect } from "expo-router";
import { useCallback, useRef, useState } from "react";

import { ApiError } from "./api.gen";
import { BackendUnavailableError } from "./lovable-api";
import { endSessionIfRefused } from "./session";

/** Plain words for a failed call; never a status code or raw error text from a crash. */
export function failureMessage(error: unknown, what: string): string {
  if (error instanceof BackendUnavailableError) return "SmatraPay can't be reached from this preview.";
  if (error instanceof ApiError && error.status >= 400 && error.status < 500 && error.status !== 404 && error.message && error.message !== "Internal error") return error.message;
  return `We couldn't ${what}. Check your connection and try again.`;
}

/** Loads on focus and on demand; keeps the last data while refreshing. */
export function useApi<T>(load: () => Promise<T>, what: string) {
  const [data, setData] = useState<T | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const loader = useRef(load);
  loader.current = load;
  const reload = useCallback(async () => {
    setLoading(true);
    try {
      setData(await loader.current());
      setError(null);
    } catch (e) {
      if (!endSessionIfRefused(e)) setError(failureMessage(e, what));
    } finally {
      setLoading(false);
    }
  }, [what]);
  useFocusEffect(useCallback(() => { void reload(); }, [reload]));
  return { data, error, loading, reload };
}
