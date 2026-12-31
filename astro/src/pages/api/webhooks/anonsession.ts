import type { APIRoute } from "astro";
import { anon } from "../../../lib/anon";
import { moveOwner } from "../../../lib/store";

// Backstop for a browser that closes before it finishes the claim.
export const POST: APIRoute = async ({ request }) => {
  await anon.handleWebhook(request, {
    onMerged: (event) => moveOwner(event.mergedFromPrincipalId, event.principalId),
  });
  return new Response(null, { status: 204 });
};
