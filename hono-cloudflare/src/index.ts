import { Hono, type Context } from "hono";
import { deleteCookie, getCookie, setCookie } from "hono/cookie";
import { createAnonSession, type AnonSessionServer } from "anonsession/server";

type Bindings = {
  ANONSESSION_PK: string;
  ANONSESSION_PROJECT_ID: string;
  ANONSESSION_SECRET_KEY: string;
  ANONSESSION_WEBHOOK_SECRET?: string;
  ANONSESSION_URL?: string;
};

interface Draft {
  id: string;
  ownerId: string;
  title: string;
  createdAt: string;
}

// Per-isolate demo store. Replace with Cloudflare D1, Durable Objects, or Hyperdrive/Postgres in production.
const drafts: Draft[] = [];
const DEMO_COOKIE = "starter_demo_user";
const serverCache = new Map<string, AnonSessionServer>();

async function moveOwner(fromId: string, toId: string): Promise<void> {
  if (!fromId || !toId || fromId === toId) return;
  for (const d of drafts) {
    if (d.ownerId === fromId) d.ownerId = toId;
  }
}

function getAnon(env: Bindings): AnonSessionServer {
  const key = `${env.ANONSESSION_URL || ""}|${env.ANONSESSION_PROJECT_ID}`;
  let instance = serverCache.get(key);
  if (!instance) {
    if (!env.ANONSESSION_PROJECT_ID || !env.ANONSESSION_SECRET_KEY) {
      throw new Error("Configure ANONSESSION_PROJECT_ID and ANONSESSION_SECRET_KEY");
    }
    instance = createAnonSession({
      baseUrl: env.ANONSESSION_URL || "https://api.anonsession.com",
      projectId: env.ANONSESSION_PROJECT_ID,
      secretKey: env.ANONSESSION_SECRET_KEY,
      webhookSecret: env.ANONSESSION_WEBHOOK_SECRET || undefined,
      onPromote: ({ userId, principalId }) => moveOwner(userId, principalId),
      onMerge: ({ fromPrincipalId, toPrincipalId }) => moveOwner(fromPrincipalId, toPrincipalId),
    });
    serverCache.set(key, instance);
  }
  return instance;
}

function getSignedInAccount(c: Context<{ Bindings: Bindings }>) {
  const userId = getCookie(c, DEMO_COOKIE)?.trim();
  if (!userId || !/^[a-zA-Z0-9_-]{2,64}$/.test(userId)) return null;
  return { provider: "demo", userId };
}

const app = new Hono<{ Bindings: Bindings }>();

app.get("/", (c) => {
  const pk = JSON.stringify(c.env.ANONSESSION_PK || "");
  const apiUrl = JSON.stringify(c.env.ANONSESSION_URL || "https://api.anonsession.com");
  return c.html(`<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width,initial-scale=1" />
  <title>AnonSession + Hono on Cloudflare Workers</title>
</head>
<body style="font-family:system-ui,sans-serif;max-width:680px;margin:40px auto;padding:0 20px;background:#fafafa;color:#111">
  <h1>AnonSession + Hono on Cloudflare Workers</h1>
  <p style="color:#555">Edge-verified guest sessions via cached JWKS, plus promote/merge claims.</p>
  <section style="background:#fff;border:1px solid #e5e7eb;border-radius:12px;padding:16px;margin-bottom:16px">
    <div id="status">Initializing...</div>
    <div id="actor" style="margin-top:6px;font-size:14px;color:#444"></div>
  </section>
  <form id="draftForm" style="display:flex;gap:8px;margin-bottom:16px">
    <input id="title" placeholder="Write a guest draft..." style="flex:1;padding:10px 12px;border-radius:8px;border:1px solid #d1d5db" />
    <button style="padding:10px 16px;border-radius:8px;border:0;background:#6545ed;color:#fff;cursor:pointer">Save draft</button>
  </form>
  <section style="background:#fff;border:1px solid #e5e7eb;border-radius:12px;padding:16px;margin-bottom:16px">
    <h2 style="margin-top:0;font-size:18px">Drafts</h2>
    <ul id="drafts" style="padding-left:18px;margin-bottom:0"></ul>
  </section>
  <section style="background:#fff;border:1px solid #e5e7eb;border-radius:12px;padding:16px">
    <h2 style="margin-top:0;font-size:18px">Account upgrade</h2>
    <form id="authForm" style="display:flex;gap:8px">
      <input id="handle" value="alice" style="flex:1;padding:10px 12px;border-radius:8px;border:1px solid #d1d5db" />
      <button style="padding:10px 16px;border-radius:8px;border:0;background:#111;color:#fff;cursor:pointer">Sign in &amp; claim</button>
    </form>
    <button id="signOut" hidden style="padding:10px 16px;border-radius:8px;border:1px solid #d1d5db;background:#fff;cursor:pointer">Sign out</button>
  </section>
  <script type="module">
    import { createAnonSessionClient } from "https://esm.sh/anonsession@0.3.2/client";
    const PK = ${pk};
    const API_URL = ${apiUrl};
    const STORAGE_KEY = "anonsession.hono.cf.refresh";
    const guest = createAnonSessionClient({ baseUrl: API_URL, publishableKey: PK, storageKey: STORAGE_KEY, autoPow: true });
    let account = null;
    const $ = (s) => document.querySelector(s);
    async function hdrs() {
      return account ? {} : { Authorization: "Bearer " + (await guest.getAccessToken()) };
    }
    async function refresh() {
      const res = await fetch("/api/drafts", { headers: await hdrs() });
      if (!res.ok) throw new Error("Load failed (" + res.status + ")");
      const data = await res.json();
      $("#actor").innerHTML = "Canonical ID: <code>" + data.actor.principalId + "</code> (" + data.actor.kind + ")";
      $("#drafts").innerHTML = data.drafts.length
        ? data.drafts.map((d) => "<li><strong>" + d.title.replace(/</g, "&lt;") + "</strong></li>").join("")
        : "<li>No drafts yet.</li>";
    }
    async function init() {
      account = (await (await fetch("/api/demo-auth")).json()).account;
      $("#authForm").hidden = Boolean(account);
      $("#signOut").hidden = !account;
      if (!account) await guest.ensureSession();
      await refresh();
      $("#status").textContent = account ? "Signed in as " + account.userId : "Browsing as guest";
    }
    $("#draftForm").onsubmit = async (e) => {
      e.preventDefault();
      const title = $("#title").value.trim();
      if (!title) return;
      await fetch("/api/drafts", {
        method: "POST",
        headers: { ...(await hdrs()), "Content-Type": "application/json" },
        body: JSON.stringify({ title }),
      });
      $("#title").value = "";
      await refresh();
    };
    $("#authForm").onsubmit = async (e) => {
      e.preventDefault();
      const res = await fetch("/api/demo-auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId: $("#handle").value }),
      });
      account = (await res.json()).account;
      if (localStorage.getItem(STORAGE_KEY)) {
        const handoff = await guest.startHandoff();
        const claim = await (await fetch("/api/claim-guest", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ claimCode: handoff.claimCode }),
        })).json();
        await guest.pollHandoff(handoff);
        $("#status").textContent = "Signed in as " + account.userId + " — " + claim.outcome;
      }
      $("#authForm").hidden = true;
      $("#signOut").hidden = false;
      await refresh();
    };
    $("#signOut").onclick = async () => {
      await fetch("/api/demo-auth", { method: "DELETE" });
      account = null;
      $("#authForm").hidden = false;
      $("#signOut").hidden = true;
      // The client stops after a claim, so start a new guest. Keep one that wasn't claimed.
      if (guest.isClaimed()) await guest.reset();
      await guest.ensureSession();
      await refresh();
      $("#status").textContent = "Signed out — started a fresh guest session";
    };
    init().catch((err) => { $("#status").textContent = err.message; });
  </script>
</body>
</html>`);
});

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
  const actor = await getAnon(c.env).resolve(c.req.raw, getSignedInAccount(c));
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
  const actor = await getAnon(c.env).resolve(c.req.raw, getSignedInAccount(c));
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
  const result = await getAnon(c.env).claim(null, {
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
  await getAnon(c.env).handleWebhook(c.req.raw, {
    onMerged: (event) => moveOwner(event.mergedFromPrincipalId, event.principalId),
  });
  return c.body(null, 204);
});

export default app;
