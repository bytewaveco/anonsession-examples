import type { APIRoute } from "astro";
import { anon } from "../../lib/anon";
import { getSignedInAccount } from "../../lib/auth";
import { createDraft, listDrafts } from "../../lib/store";

export const GET: APIRoute = async ({ request, cookies }) => {
  const actor = await anon.resolve(request, getSignedInAccount(cookies));
  if (!actor) return Response.json({ error: "Unauthorized" }, { status: 401 });
  return Response.json({
    actor: { kind: actor.kind, principalId: actor.principalId },
    drafts: listDrafts(actor.principalId),
  });
};

export const POST: APIRoute = async ({ request, cookies }) => {
  const actor = await anon.resolve(request, getSignedInAccount(cookies));
  if (!actor) return Response.json({ error: "Unauthorized" }, { status: 401 });
  const body = (await request.json().catch(() => null)) as { title?: unknown } | null;
  if (typeof body?.title !== "string" || !body.title.trim()) {
    return Response.json({ error: "Draft title is required" }, { status: 400 });
  }
  return Response.json({ draft: createDraft(actor.principalId, body.title) }, { status: 201 });
};
