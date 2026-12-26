import { createFileRoute } from "@tanstack/react-router";

import { CheckedMeterOutput, TokenCheckerInput } from "@/lib/api-schemas/resident";
import { apiHandlers, apiPost } from "@/lib/api-route";

// Token Checker step one: confirms the exact meter number through the same checked lookup as the website. No tokens are returned here.
export const Route = createFileRoute("/api/public/resident/token-checker")({
  server: {
    handlers: apiHandlers(
      apiPost({
        name: "checkTokenMeter",
        input: TokenCheckerInput,
        output: CheckedMeterOutput,
        handler: async ({ input, userId, request }) => {
          const { asResident } = await import("@/lib/resident-api.server");
          return asResident(request, async () => {
            const { createCheckerClient, checkPublicMeter } = await import("@/lib/token-checker.server");
            const { phoneHash } = await import("@/lib/resident-phone");
            const url = process.env["SUPABASE_URL"]; const key = process.env["SUPABASE_PUBLISHABLE_KEY"];
            if (!url || !key) throw new Error("Meter verification is unavailable. Please try again.");
            // Lookups are throttled per signed-in resident, not per network address.
            const requestKey = await phoneHash(`resident-app:${userId}`);
            const result = await checkPublicMeter(createCheckerClient(url, key), { meter_number: input.meterNumber }, requestKey);
            return { meter: result.meter ? { meterNumber: result.meter.meter_number, type: result.meter.type } : null, support: result.support };
          });
        },
      }),
    ),
  },
});
