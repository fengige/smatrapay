import { createFileRoute } from "@tanstack/react-router";

/** NCBA Pay Bill payment notification (public; authenticated in-handler). */
export const Route = createFileRoute("/api/public/ncba/notification")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const { handleNcbaNotification } = await import("@/lib/ncba.server");
        return handleNcbaNotification(request);
      },
    },
  },
});
