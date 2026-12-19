import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod/v4";

import { CreateRequestInput, iso, ServiceRequest } from "@/lib/api-schemas/resident";
import { apiGet, apiHandlers, apiPost } from "@/lib/api-route";

export const Route = createFileRoute("/api/public/resident/requests")({
  server: {
    handlers: apiHandlers(
      apiGet({
        name: "listResidentRequests",
        output: z.object({ requests: z.array(ServiceRequest) }),
        handler: async ({ supabase, userId, request }) => {
          const { asResident } = await import("@/lib/resident-api.server");
          return asResident(request, async () => {
            const { listResidentRequests } = await import("@/lib/resident-portal.server");
            const rows = await listResidentRequests({ supabase, userId });
            return {
              requests: rows.map((r: any) => ({
                id: r.id, requestNumber: r.request_number ?? "—", issueType: r.issue_type ?? "Request", status: String(r.status),
                priority: r.priority ?? null, description: r.description ?? null, createdAt: iso(r.created_at),
              })),
            };
          });
        },
      }),
      apiPost({
        name: "createResidentRequest",
        input: CreateRequestInput,
        output: z.object({ requestNumber: z.string() }),
        handler: async ({ input, supabase, userId, request }) => {
          const { asResident } = await import("@/lib/resident-api.server");
          return asResident(request, async () => {
            const { createResidentRequest } = await import("@/lib/resident-portal.server");
            const created = await createResidentRequest({ supabase, userId },
              { meter_id: input.meterId, issue_type: input.issueType, priority: input.priority, description: input.description, photo_paths: [] });
            return { requestNumber: created.request_number };
          });
        },
      }),
    ),
  },
});
