import { json } from "@sveltejs/kit";
import { anon } from "#lib/server/anon.ts";
import { getSignedInAccount } from "#lib/server/auth.ts";
import { createDraft, listDrafts } from "#lib/server/store.ts";
import type { RequestHandler } from "./$types";

export const GET: RequestHandler = async ({ request, cookies }) => {
  const actor = await anon.resolve(request, getSignedInAccount(cookies));
  if (!actor) return json({ error: "Unauthorized" }, { status: 401 });
  return json({
    actor: { kind: actor.kind, principalId: actor.principalId },
    drafts: listDrafts(actor.principalId),
  });
};

export const POST: RequestHandler = async ({ request, cookies }) => {
  const actor = await anon.resolve(request, getSignedInAccount(cookies));
  if (!actor) return json({ error: "Unauthorized" }, { status: 401 });
  const body = (await request.json().catch(() => null)) as { title?: unknown } | null;
  if (typeof body?.title !== "string" || !body.title.trim()) {
    return json({ error: "Draft title is required" }, { status: 400 });
  }
  return json({ draft: createDraft(actor.principalId, body.title) }, { status: 201 });
};
