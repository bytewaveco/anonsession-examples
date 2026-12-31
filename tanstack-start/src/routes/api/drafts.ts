import { createFileRoute } from "@tanstack/react-router";
import { getAnonServer } from "../../lib/anon";
import { getSignedInAccount } from "../../lib/auth";
import { createDraft, listDrafts } from "../../lib/store";

export const Route = createFileRoute("/api/drafts")({
  server: {
    handlers: {
      GET: async ({ request }) => {
        const actor = await getAnonServer().resolve(request, getSignedInAccount(request));
        if (!actor) return Response.json({ error: "Unauthorized" }, { status: 401 });
        return Response.json({
          actor: {
            kind: actor.kind,
            principalId: actor.principalId,
            principalLinked: actor.kind === "authenticated" ? actor.principalLinked : true,
          },
          drafts: listDrafts(actor.principalId),
        });
      },
      POST: async ({ request }) => {
        const actor = await getAnonServer().resolve(request, getSignedInAccount(request));
        if (!actor) return Response.json({ error: "Unauthorized" }, { status: 401 });
        const body = (await request.json().catch(() => null)) as { title?: unknown } | null;
        if (!body || typeof body.title !== "string" || !body.title.trim()) {
          return Response.json({ error: "Draft title is required" }, { status: 400 });
        }
        return Response.json({ draft: createDraft(actor.principalId, body.title) }, { status: 201 });
      },
    },
  },
});
