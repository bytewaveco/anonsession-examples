import { serve } from "@hono/node-server";
import { Hono, type Context } from "hono";
import { deleteCookie, getCookie, setCookie } from "hono/cookie";
import { createAnonSession, type AnonSessionServer } from "anonsession/server";

interface Draft {
  id: string;
  ownerId: string;
  title: string;
  createdAt: string;
}

const drafts: Draft[] = [];
const DEMO_COOKIE = "starter_demo_user";

async function moveOwner(fromId: string, toId: string): Promise<void> {
  if (!fromId || !toId || fromId === toId) return;
  for (const d of drafts) {
    if (d.ownerId === fromId) d.ownerId = toId;
  }
}

let cachedAnon: AnonSessionServer | null = null;
function getAnon(): AnonSessionServer {
  if (cachedAnon) return cachedAnon;
  const projectId = process.env.ANONSESSION_PROJECT_ID;
  const secretKey = process.env.ANONSESSION_SECRET_KEY;
  if (!projectId || !secretKey) {
    throw new Error("Set ANONSESSION_PROJECT_ID and ANONSESSION_SECRET_KEY in .env");
  }
  cachedAnon = createAnonSession({
    baseUrl: process.env.ANONSESSION_URL || "https://api.anonsession.com",
    projectId,
    secretKey,
    webhookSecret: process.env.ANONSESSION_WEBHOOK_SECRET || undefined,
    onPromote: ({ userId, principalId }) => moveOwner(userId, principalId),
    onMerge: ({ fromPrincipalId, toPrincipalId }) => moveOwner(fromPrincipalId, toPrincipalId),
  });
  return cachedAnon;
}

function getSignedInAccount(c: Context) {
  const userId = getCookie(c, DEMO_COOKIE)?.trim();
  if (!userId || !/^[a-zA-Z0-9_-]{2,64}$/.test(userId)) return null;
  return { provider: "demo", userId };
}

const app = new Hono();

app.get("/api/demo-auth", (c) => c.json({ account: getSignedInAccount(c) }));

app.post("/api/demo-auth", async (c) => {
  const body = (await c.req.json().catch(() => null)) as { userId?: unknown } | null;
  const userId = typeof body?.userId === "string" ? body.userId.trim() : "";
  if (!/^[a-zA-Z0-9_-]{2,64}$/.test(userId)) {
    return c.json({ error: "Enter a handle (2-64 letters, digits, _ or -)" }, 400);
  }
  setCookie(c, DEMO_COOKIE, userId, { httpOnly: true, sameSite: "Lax", path: "/", maxAge: 86400 });
  return c.json({ account: { provider: "demo", userId } });
});

app.delete("/api/demo-auth", (c) => {
  deleteCookie(c, DEMO_COOKIE, { path: "/" });
  return c.json({ account: null });
});

app.get("/api/drafts", async (c) => {
  const actor = await getAnon().resolve(c.req.raw, getSignedInAccount(c));
  if (!actor) return c.json({ error: "Unauthorized" }, 401);
  return c.json({
    actor: {
      kind: actor.kind,
      principalId: actor.principalId,
      principalLinked: actor.kind === "authenticated" ? actor.principalLinked : true,
    },
    drafts: drafts
      .filter((d) => d.ownerId === actor.principalId)
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt)),
  });
});

app.post("/api/drafts", async (c) => {
  const actor = await getAnon().resolve(c.req.raw, getSignedInAccount(c));
  if (!actor) return c.json({ error: "Unauthorized" }, 401);
  const body = (await c.req.json().catch(() => null)) as { title?: unknown } | null;
  if (!body || typeof body.title !== "string" || !body.title.trim()) {
    return c.json({ error: "Draft title is required" }, 400);
  }
  const draft: Draft = {
    id: crypto.randomUUID(),
    ownerId: actor.principalId,
    title: body.title.trim().slice(0, 140),
    createdAt: new Date().toISOString(),
  };
  drafts.push(draft);
  return c.json({ draft }, 201);
});

app.post("/api/claim-guest", async (c) => {
  const secFetchSite = c.req.header("Sec-Fetch-Site");
  if (secFetchSite && secFetchSite !== "same-origin") {
    return c.json({ error: "Forbidden" }, 403);
  }
  const account = getSignedInAccount(c);
  if (!account) return c.json({ error: "Sign in required" }, 401);
  const body = (await c.req.json().catch(() => null)) as { claimCode?: unknown } | null;
  if (!body || typeof body.claimCode !== "string" || !body.claimCode.trim()) {
    return c.json({ error: "claimCode is required" }, 400);
  }
  const result = await getAnon().claim(null, {
    provider: account.provider,
    userId: account.userId,
    claimCode: body.claimCode.trim(),
  });
  return c.json({
    outcome: result.outcome,
    principalId: result.principalId,
    mergedFromPrincipalId: result.mergedFromPrincipalId ?? null,
  });
});

app.post("/api/webhooks/anonsession", async (c) => {
  await getAnon().handleWebhook(c.req.raw, {
    onMerged: (event) => moveOwner(event.mergedFromPrincipalId, event.principalId),
  });
  return c.body(null, 204);
});

const port = Number(process.env.PORT || 3001);
console.log(`API server listening on http://localhost:${port}`);
serve({ fetch: app.fetch, port });
