import { createFileRoute } from "@tanstack/react-router";

import { CheckedTokensOutput, toCheckedTokens, TokenCheckerInput } from "@/lib/api-schemas/resident";
import { apiHandlers, apiPost } from "@/lib/api-route";

// Token Checker step two: the three most recent tokens of a meter the lookup verifies again; an unverified meter is refused.
export const Route = createFileRoute("/api/public/resident/token-checker_/tokens")({
  server: {
    handlers: apiHandlers(
      apiPost({
        name: "listCheckedTokens",
        input: TokenCheckerInput,
        output: CheckedTokensOutput,
        handler: async ({ input, userId, request }) => {
          const { asResident } = await import("@/lib/resident-api.server");
          return asResident(request, async () => {
            const { createCheckerClient, readCheckedTokens } = await import("@/lib/token-checker.server");
            const { phoneHash } = await import("@/lib/resident-phone");
            const url = process.env["SUPABASE_URL"]; const key = process.env["SUPABASE_PUBLISHABLE_KEY"];
            if (!url || !key) throw new Error("Could not load recent tokens. Please try again.");
            // Lookups are throttled per signed-in resident, not per network address.
            const requestKey = await phoneHash(`resident-app:${userId}`);
            return toCheckedTokens(await readCheckedTokens(createCheckerClient(url, key), { meter_number: input.meterNumber }, requestKey));
          });
        },
      }),
    ),
  },
});
