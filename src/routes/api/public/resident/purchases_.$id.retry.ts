import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod/v4";

import { RetryOutput } from "@/lib/api-schemas/resident";
import { apiHandlers, apiPost } from "@/lib/api-route";

export const Route = createFileRoute("/api/public/resident/purchases_/$id/retry")({
  server: {
    handlers: apiHandlers(
      apiPost({
        name: "retryResidentPurchase",
        input: z.object({ id: z.uuid() }),
        output: RetryOutput,
        handler: async ({ input, supabase, userId, request }) => {
          const { asResident } = await import("@/lib/resident-api.server");
          return asResident(request, async () => {
            const { retryResidentPurchase } = await import("@/lib/resident-portal.server");
            const r = await retryResidentPurchase({ supabase, userId }, { id: input.id });
            return { status: r.status, message: r.message ?? null };
          });
        },
      }),
    ),
  },
});
