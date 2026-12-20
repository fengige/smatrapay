import { createFileRoute } from "@tanstack/react-router";

import { ChatThread, ThreadInput } from "@/lib/api-schemas/resident-chat";
import { apiGet, apiHandlers } from "@/lib/api-route";

export const Route = createFileRoute("/api/public/resident/chats_/$id")({
  server: {
    handlers: apiHandlers(
      apiGet({
        name: "getResidentChat",
        input: ThreadInput,
        output: ChatThread,
        handler: async ({ input, supabase, userId, request }) => {
          const { asResident } = await import("@/lib/resident-api.server");
          return asResident(request, async () => (await import("@/lib/resident-chat.server")).residentChatThread({ supabase, userId }, input));
        },
      }),
    ),
  },
});
