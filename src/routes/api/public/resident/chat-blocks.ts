import { createFileRoute } from "@tanstack/react-router";

import { BlockInput, Ok, UnblockInput } from "@/lib/api-schemas/resident-chat";
import { apiDelete, apiHandlers, apiPost } from "@/lib/api-route";

export const Route = createFileRoute("/api/public/resident/chat-blocks")({
  server: {
    handlers: apiHandlers(
      apiPost({
        name: "blockResidentChatMember",
        input: BlockInput,
        output: Ok,
        handler: async ({ input, supabase, userId, request }) => {
          const { asResident } = await import("@/lib/resident-api.server");
          return asResident(request, async () => (await import("@/lib/resident-chat.server")).blockResidentChatMember({ supabase, userId }, input));
        },
      }),
      apiDelete({
        name: "unblockResidentChatMember",
        input: UnblockInput,
        output: Ok,
        handler: async ({ input, supabase, userId, request }) => {
          const { asResident } = await import("@/lib/resident-api.server");
          return asResident(request, async () => (await import("@/lib/resident-chat.server")).unblockResidentChatMember({ supabase, userId }, input.userId));
        },
      }),
    ),
  },
});
