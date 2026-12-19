import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod/v4";

import { apiHandlers, apiPost } from "@/lib/api-route";

export const Route = createFileRoute("/api/public/resident/sign-out")({
  server: {
    handlers: apiHandlers(
      apiPost({
        name: "residentSignOut",
        output: z.object({ ok: z.boolean() }),
        handler: async ({ request }) => {
          const { signOutResidentApp } = await import("@/lib/resident-api.server");
          await signOutResidentApp(request);
          return { ok: true };
        },
      }),
    ),
  },
});
