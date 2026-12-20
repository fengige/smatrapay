import { createFileRoute } from "@tanstack/react-router";

import { ChatList } from "@/lib/api-schemas/resident-chat";
import { apiGet, apiHandlers } from "@/lib/api-route";

export const Route = createFileRoute("/api/public/resident/chats")({
  server: {
    handlers: apiHandlers(
      apiGet({
        name: "listResidentChats",
        output: ChatList,
        handler: async ({ supabase, userId, request }) => {
          const { asResident } = await import("@/lib/resident-api.server");
          return asResident(request, async () => (await import("@/lib/resident-chat.server")).residentChats({ supabase, userId }));
        },
      }),
    ),
  },
});
