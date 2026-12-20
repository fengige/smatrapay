import { createFileRoute } from "@tanstack/react-router";

import { MuteInput, Ok } from "@/lib/api-schemas/resident-chat";
import { apiHandlers, apiPost } from "@/lib/api-route";

export const Route = createFileRoute("/api/public/resident/chats_/$id/mute")({
  server: {
    handlers: apiHandlers(
      apiPost({
        name: "setResidentChatMuted",
        input: MuteInput,
        output: Ok,
        handler: async ({ input, supabase, userId, request }) => {
          const { asResident } = await import("@/lib/resident-api.server");
          return asResident(request, async () => (await import("@/lib/resident-chat.server")).muteResidentChat({ supabase, userId }, input));
        },
      }),
    ),
  },
});
