import { AnonSessionError } from "anonsession";
import { anon } from "#lib/server/anon.ts";
import { moveOwner } from "#lib/server/store.ts";
import type { RequestHandler } from "./$types";

// Backstop for a browser that closes before it finishes the claim.
export const POST: RequestHandler = async ({ request }) => {
  try {
    await anon.handleWebhook(request, {
      onPromoted: (event) => moveOwner(event.userId, event.principalId),
      onMerged: (event) => moveOwner(event.mergedFromPrincipalId, event.principalId),
    });
  } catch (error) {
    // A bad signature or payload. Other errors return 500, so the event is sent again.
    if (!(error instanceof AnonSessionError)) throw error;
    return new Response(error.message, { status: error.status });
  }
  return new Response(null, { status: 204 });
};
