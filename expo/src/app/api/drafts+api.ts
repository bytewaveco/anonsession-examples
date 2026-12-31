import { getAnonServer } from "@/lib/anon";
import { getSignedInAccount } from "@/lib/auth";
import { createDraft, listDrafts } from "@/lib/store";

export async function GET(request: Request) {
  const actor = await getAnonServer().resolve(request, getSignedInAccount(request));
  if (!actor) return Response.json({ error: "Unauthorized" }, { status: 401 });
  return Response.json({
    actor: { kind: actor.kind, principalId: actor.principalId },
    drafts: listDrafts(actor.principalId),
  });
}

export async function POST(request: Request) {
  const actor = await getAnonServer().resolve(request, getSignedInAccount(request));
  if (!actor) return Response.json({ error: "Unauthorized" }, { status: 401 });
  const body = (await request.json().catch(() => null)) as { title?: unknown } | null;
  if (typeof body?.title !== "string" || !body.title.trim()) {
    return Response.json({ error: "Draft title is required" }, { status: 400 });
  }
  return Response.json({ draft: createDraft(actor.principalId, body.title) }, { status: 201 });
}
