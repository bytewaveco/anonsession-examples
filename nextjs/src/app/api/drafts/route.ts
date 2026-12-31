import { NextResponse } from "next/server";
import { getAnonServer } from "@/lib/anon";
import { getSignedInAccount } from "@/lib/auth";
import { createDraft, listDrafts } from "@/lib/store";

export async function GET(request: Request) {
  const account = await getSignedInAccount();
  const actor = await getAnonServer().resolve(request, account);
  if (!actor) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  return NextResponse.json({
    actor: {
      kind: actor.kind,
      principalId: actor.principalId,
      principalLinked: actor.kind === "authenticated" ? actor.principalLinked : true,
    },
    drafts: listDrafts(actor.principalId),
  });
}

export async function POST(request: Request) {
  const account = await getSignedInAccount();
  const actor = await getAnonServer().resolve(request, account);
  if (!actor) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const body = (await request.json().catch(() => null)) as { title?: unknown } | null;
  if (!body || typeof body.title !== "string" || !body.title.trim()) {
    return NextResponse.json({ error: "Draft title is required" }, { status: 400 });
  }
  const draft = createDraft(actor.principalId, body.title);
  return NextResponse.json({ draft }, { status: 201 });
}
