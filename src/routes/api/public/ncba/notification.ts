import { createFileRoute } from "@tanstack/react-router";

/** NCBA Pay Bill payment notification (public; authenticated in-handler). */
export const Route = createFileRoute("/api/public/ncba/notification")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const { ack, matchNcbaAuth, ncbaPayload, parseNcbaAmount, processNcbaNotification, resolveNcbaConfig } = await import(
          "@/lib/ncba.server"
        );

        let body: unknown;
        try {
          body = await request.json();
        } catch {
          return ack("1", "Invalid JSON", 400);
        }
        const parsed = ncbaPayload.safeParse(body);
        if (!parsed.success) return ack("1", "Invalid request", 400);

        // The meter owner's own NCBA configuration signs the notification; platform settings are the fallback.
        let resolved;
        try {
          resolved = await resolveNcbaConfig(parsed.data.Narrative, parsed.data.BusinessShortCode);
        } catch {
          return ack("1", "Temporary error — retry later", 500);
        }
        if (resolved.kind === "none") return ack("1", "Service not configured", 503);
        if (resolved.kind === "disabled") return ack("1", "NCBA Bank payments are disabled for this account", 403);

        const matched = matchNcbaAuth(parsed.data, resolved.configs);
        const authError = "error" in matched ? matched.error : null;
        if (authError) return ack("1", authError === "TRANS_TYPE_UNSUPPORTED" ? "Unsupported transaction type" : "Unauthorized", authError === "TRANS_TYPE_UNSUPPORTED" ? 400 : 401);

        const amount = parseNcbaAmount(parsed.data.TransAmount);
        if (amount === null) return ack("1", "Invalid amount", 400);

        try {
          return await processNcbaNotification(parsed.data, amount);
        } catch {
          return ack("1", "Temporary error — retry later", 500);
        }
      },
    },
  },
});
