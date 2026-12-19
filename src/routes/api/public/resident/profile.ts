import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod/v4";

import { Profile, UpdateProfileInput } from "@/lib/api-schemas/resident";
import { apiGet, apiHandlers, apiPatch } from "@/lib/api-route";

export const Route = createFileRoute("/api/public/resident/profile")({
  server: {
    handlers: apiHandlers(
      apiGet({
        name: "getResidentProfile",
        output: Profile,
        handler: async ({ supabase, userId, request }) => {
          const { asResident } = await import("@/lib/resident-api.server");
          return asResident(request, async () => {
            const { data, error } = await supabase.from("users").select("name, email, phone, address, username").eq("id", userId).single();
            if (error) throw error;
            return { name: data.name ?? null, email: data.email ?? null, phone: data.phone ?? null, address: data.address ?? null, username: data.username ?? null };
          });
        },
      }),
      apiPatch({
        name: "updateResidentProfile",
        input: UpdateProfileInput,
        output: z.object({ ok: z.boolean() }),
        handler: async ({ input, supabase, userId, request }) => {
          const { asResident } = await import("@/lib/resident-api.server");
          return asResident(request, async () => {
            const { updateResidentProfile } = await import("@/lib/resident-portal.server");
            await updateResidentProfile({ supabase, userId }, { name: input.name, phone: input.phone, address: input.address });
            return { ok: true };
          });
        },
      }),
    ),
  },
});
