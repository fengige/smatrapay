import { createFileRoute } from "@tanstack/react-router";

import { Ok, ReportInput } from "@/lib/api-schemas/resident-chat";
import { apiHandlers, apiPost } from "@/lib/api-route";

export const Route = createFileRoute("/api/public/resident/chat-messages/$id/report")({
  server: {
    handlers: apiHandlers(
      apiPost({
        name: "reportResidentChatMessage",
        input: ReportInput,
        output: Ok,
        handler: async ({ input, supabase, userId, request }) => {
          const { asResident } = await import("@/lib/resident-api.server");
          return asResident(request, async () => (await import("@/lib/resident-chat.server")).reportResidentChatMessage({ supabase, userId }, input));
        },
      }),
    ),
  },
});
