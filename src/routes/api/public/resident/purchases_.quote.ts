import { createFileRoute } from "@tanstack/react-router";

import { QuoteInput, QuoteOutput } from "@/lib/api-schemas/resident";
import { apiHandlers, apiPost } from "@/lib/api-route";

export const Route = createFileRoute("/api/public/resident/purchases_/quote")({
  server: {
    handlers: apiHandlers(
      apiPost({
        name: "quoteResidentPurchase",
        input: QuoteInput,
        output: QuoteOutput,
        handler: async ({ input, supabase, userId, request }) => {
          const { asResident } = await import("@/lib/resident-api.server");
          return asResident(request, async () => {
            const { quoteResidentPurchase } = await import("@/lib/resident-portal.server");
            const q: any = await quoteResidentPurchase({ supabase, userId }, { meter_id: input.meterId, amount: input.amount });
            return {
              totalToPay: Number(q.total_to_pay), netAmount: Number(q.net_amount), commissionAmount: Number(q.commission_amount ?? 0),
              vatAmount: Number(q.vat_on_commission_amount ?? 0), estimatedUnits: q.estimated_units == null ? null : Number(q.estimated_units),
              pricePerUnit: Number(q.price_per_unit ?? 0),
            };
          });
        },
      }),
    ),
  },
});
