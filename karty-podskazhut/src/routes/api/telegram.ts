import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/api/telegram")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const { handleTelegramUpdate } = await import("@/lib/passes.server");
        return handleTelegramUpdate(request);
      },
    },
  },
});
