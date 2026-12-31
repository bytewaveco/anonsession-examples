import { getAnonServer } from "@/lib/anon";
import { moveOwner } from "@/lib/store";

export async function POST(request: Request) {
  await getAnonServer().handleWebhook(request, {
    onMerged: (event) => moveOwner(event.mergedFromPrincipalId, event.principalId),
  });
  return new Response(null, { status: 204 });
}
