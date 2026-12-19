import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod/v4";

import { iso, PurchaseDetail } from "@/lib/api-schemas/resident";
import { apiGet, apiHandlers } from "@/lib/api-route";

export const Route = createFileRoute("/api/public/resident/purchases_/$id")({
  server: {
    handlers: apiHandlers(
      apiGet({
        name: "getResidentPurchase",
        input: z.object({ id: z.uuid() }),
        output: PurchaseDetail,
        handler: async ({ input, supabase, userId, request }) => {
          const { asResident } = await import("@/lib/resident-api.server");
          return asResident(request, async () => {
            const { readResidentPurchase } = await import("@/lib/resident-portal.server");
            const p: any = await readResidentPurchase({ supabase, userId }, { id: input.id });
            return {
              id: p.id, meterNumber: String(p.meter_number), meterType: p.meter_type, amount: p.amount, status: p.status,
              createdAt: iso(p.created_at), receipt: p.receipt ?? null, error: p.error ?? null, phone: p.phone ?? null,
              token: p.token?.token
                ? { token: String(p.token.token), units: p.token.units == null ? null : Number(p.token.units), netAmount: p.token.net_amount == null ? null : Number(p.token.net_amount) }
                : null,
            };
          });
        },
      }),
    ),
  },
});
