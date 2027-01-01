import { getAnonServer } from "@/lib/anon";
import { getSignedInAccount } from "@/lib/auth";
import { listChats } from "@/lib/store";

export async function GET(request: Request) {
  const account = await getSignedInAccount();
  const actor = await getAnonServer().resolve(request, account);
  if (!actor) return Response.json({ error: "Unauthorized" }, { status: 401 });
  return Response.json({
    account,
    actor: { kind: actor.kind, principalId: actor.principalId },
    chats: listChats(actor.principalId),
  });
}
