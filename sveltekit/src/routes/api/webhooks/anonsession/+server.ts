import { anon } from "#lib/server/anon.ts";
import { moveOwner } from "#lib/server/store.ts";
import type { RequestHandler } from "./$types";

// Backstop for a browser that closes before it finishes the claim.
export const POST: RequestHandler = async ({ request }) => {
  await anon.handleWebhook(request, {
    onMerged: (event) => moveOwner(event.mergedFromPrincipalId, event.principalId),
  });
  return new Response(null, { status: 204 });
};
