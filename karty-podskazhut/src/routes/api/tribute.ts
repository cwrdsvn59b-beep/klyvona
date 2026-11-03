import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/api/tribute")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const { handleTributeWebhook } = await import("@/lib/access.server");
        return handleTributeWebhook(request);
      },
    },
  },
});
