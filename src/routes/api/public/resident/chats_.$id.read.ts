import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod/v4";

import { Ok } from "@/lib/api-schemas/resident-chat";
import { apiHandlers, apiPost } from "@/lib/api-route";

export const Route = createFileRoute("/api/public/resident/chats_/$id/read")({
  server: {
    handlers: apiHandlers(
      apiPost({
        name: "markResidentChatRead",
        input: z.object({ id: z.uuid() }),
        output: Ok,
        handler: async ({ input, supabase, userId, request }) => {
          const { asResident } = await import("@/lib/resident-api.server");
          return asResident(request, async () => (await import("@/lib/resident-chat.server")).markResidentChatRead({ supabase, userId }, input.id));
        },
      }),
    ),
  },
});
