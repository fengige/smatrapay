import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod/v4";

import { Purchase, StartPurchaseInput, StartPurchaseOutput, toPurchase } from "@/lib/api-schemas/resident";
import { apiGet, apiHandlers, apiPost } from "@/lib/api-route";

export const Route = createFileRoute("/api/public/resident/purchases")({
  server: {
    handlers: apiHandlers(
      apiGet({
        name: "listResidentPurchases",
        output: z.object({ purchases: z.array(Purchase) }),
        handler: async ({ supabase, userId, request }) => {
          const { asResident } = await import("@/lib/resident-api.server");
          return asResident(request, async () => {
            const { listResidentPurchases } = await import("@/lib/resident-portal.server");
            const rows = await listResidentPurchases({ supabase, userId }, {});
            return { purchases: rows.slice(0, 100).map(toPurchase) };
          });
        },
      }),
      apiPost({
        name: "startResidentPurchase",
        input: StartPurchaseInput,
        output: StartPurchaseOutput,
        handler: async ({ input, supabase, userId, request }) => {
          const { asResident } = await import("@/lib/resident-api.server");
          return asResident(request, async () => {
            const { startResidentPurchase } = await import("@/lib/resident-portal.server");
            // The payment provider confirms to the host this call arrived on, which serves the confirmation route.
            const started = await startResidentPurchase({ supabase, userId },
              { meter_id: input.meterId, amount: input.amount, phone: input.phone, request_id: input.requestId }, new URL(request.url).origin);
            return { id: started.id, status: started.status, message: started.message ?? null };
          });
        },
      }),
    ),
  },
});
