import { createFileRoute } from "@tanstack/react-router";

import { SignInInput, SignInOutput } from "@/lib/api-schemas/resident";
import { apiHandlers, apiPost } from "@/lib/api-route";

export const Route = createFileRoute("/api/public/resident/sign-in")({
  server: {
    handlers: apiHandlers(
      // Open by nature: it is the sign-in itself. Persistent hashed account/IP limits and a generic refusal guard it.
      apiPost({
        name: "residentSignIn",
        public: true,
        input: SignInInput,
        output: SignInOutput,
        handler: async ({ input, request }) => {
          const { signInResidentForApp } = await import("@/lib/resident-api.server");
          return signInResidentForApp(input, request.headers.get("cf-connecting-ip") ?? "shared-preview");
        },
      }),
    ),
  },
});

