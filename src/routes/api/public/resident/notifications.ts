import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod/v4";

import { iso, isoOrNull, Notice } from "@/lib/api-schemas/resident";
import { apiGet, apiHandlers, apiPost } from "@/lib/api-route";

export const Route = createFileRoute("/api/public/resident/notifications")({
  server: {
    handlers: apiHandlers(
      apiGet({
        name: "listResidentNotifications",
        output: z.object({ notifications: z.array(Notice) }),
        handler: async ({ supabase, userId, request }) => {
          const { asResident } = await import("@/lib/resident-api.server");
          return asResident(request, async () => {
            const { data, error } = await supabase.from("notifications").select("id, title, message, read_at, created_at")
              .eq("user_id", userId).order("created_at", { ascending: false }).limit(50);
            if (error) throw error;
            return { notifications: data.map((n) => ({ id: n.id, title: n.title ?? "Notification", message: n.message ?? null, readAt: isoOrNull(n.read_at), createdAt: iso(n.created_at) })) };
          });
        },
      }),
      apiPost({
        name: "markResidentNotificationsRead",
        output: z.object({ ok: z.boolean() }),
        handler: async ({ supabase, userId, request }) => {
          const { asResident } = await import("@/lib/resident-api.server");
          return asResident(request, async () => {
            const { error } = await supabase.from("notifications").update({ read_at: new Date().toISOString() }).eq("user_id", userId).is("read_at", null);
            if (error) throw error;
            return { ok: true };
          });
        },
      }),
    ),
  },
});
