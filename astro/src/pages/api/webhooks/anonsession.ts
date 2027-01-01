import type { APIRoute } from "astro";
import { AnonSessionError } from "anonsession";
import { anon } from "../../../lib/anon";
import { moveOwner } from "../../../lib/store";

// Backstop for a browser that closes before it finishes the claim.
export const POST: APIRoute = async ({ request }) => {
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
