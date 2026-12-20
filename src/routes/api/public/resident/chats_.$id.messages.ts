import { createFileRoute } from "@tanstack/react-router";

import { ChatMessage, SendInput } from "@/lib/api-schemas/resident-chat";
import { apiHandlers, apiPost } from "@/lib/api-route";

export const Route = createFileRoute("/api/public/resident/chats_/$id/messages")({
  server: {
    handlers: apiHandlers(
      apiPost({
        name: "sendResidentChatMessage",
        input: SendInput,
        output: ChatMessage,
        handler: async ({ input, supabase, userId, request }) => {
          const { asResident } = await import("@/lib/resident-api.server");
          return asResident(request, async () => (await import("@/lib/resident-chat.server")).sendResidentChat({ supabase, userId }, input));
        },
      }),
    ),
  },
});
