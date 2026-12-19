import { createFileRoute } from "@tanstack/react-router";

import { HomeOutput, isoOrNull, toPurchase } from "@/lib/api-schemas/resident";
import { apiGet, apiHandlers } from "@/lib/api-route";

export const Route = createFileRoute("/api/public/resident/home")({
  server: {
    handlers: apiHandlers(
      apiGet({
        name: "getResidentHome",
        output: HomeOutput,
        handler: async ({ supabase, userId, request }) => {
          const { asResident } = await import("@/lib/resident-api.server");
          return asResident(request, async () => {
            const { residentHome } = await import("@/lib/resident-portal.server");
            const home = await residentHome({ supabase, userId });
            const unread = await supabase.from("notifications").select("id", { count: "exact", head: true }).eq("user_id", userId).is("read_at", null);
            return {
              name: home.name, paidThisMonth: home.paidThisMonth, activeRequests: home.activeJobs, unreadNotifications: unread.count ?? 0,
              meters: home.meters.map((m: any) => ({
                id: m.id, meterNumber: String(m.meter_number), type: m.type, status: m.status ?? null, unitNumber: m.unit_number,
                propertyName: m.property_name, pricePerUnit: m.price_per_unit, lastPurchaseAt: isoOrNull(m.last_purchase_at),
              })),
              recentPurchases: home.recentPurchases.map((p: any) => toPurchase(p)),
            };
          });
        },
      }),
    ),
  },
});
