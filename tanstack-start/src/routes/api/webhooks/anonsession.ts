import { createFileRoute } from "@tanstack/react-router";
import { getAnonServer } from "../../../lib/anon";
import { moveOwner } from "../../../lib/store";

export const Route = createFileRoute("/api/webhooks/anonsession")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        await getAnonServer().handleWebhook(request, {
          onMerged: (event) => moveOwner(event.mergedFromPrincipalId, event.principalId),
        });
        return new Response(null, { status: 204 });
      },
    },
  },
});
