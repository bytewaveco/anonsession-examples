from __future__ import annotations

import json
import os
import re
import uuid
from contextlib import asynccontextmanager
from datetime import datetime, timezone
from typing import Any

from anonsession import (
    AnonSessionError,
    AuthenticatedUserInput,
    create_async_anon_session,
)
from fastapi import FastAPI, HTTPException, Request, Response
from fastapi.responses import HTMLResponse
from pydantic import BaseModel, Field

DEMO_COOKIE = "starter_demo_user"
HANDLE_RE = re.compile(r"^[a-zA-Z0-9_-]{2,64}$")

# In-memory demo store. Replace with Postgres/SQLAlchemy in production:
#   UPDATE drafts SET owner_id = :to WHERE owner_id = :from
DRAFTS: list[dict[str, str]] = []


async def move_owner(from_id: str, to_id: str) -> None:
    if not from_id or not to_id or from_id == to_id:
        return
    for draft in DRAFTS:
        if draft["owner_id"] == from_id:
            draft["owner_id"] = to_id


def get_signed_in_user(request: Request) -> AuthenticatedUserInput | None:
    user_id = (request.cookies.get(DEMO_COOKIE) or "").strip()
    if not HANDLE_RE.match(user_id):
        return None
    return AuthenticatedUserInput(provider="demo", user_id=user_id)


anon = create_async_anon_session(
    base_url=os.environ.get("ANONSESSION_URL", "https://api.anonsession.com"),
    project_id=os.environ.get("ANONSESSION_PROJECT_ID", "prj_replace_me"),
    secret_key=os.environ.get("ANONSESSION_SECRET_KEY", "sk_replace_me"),
    webhook_secret=os.environ.get("ANONSESSION_WEBHOOK_SECRET") or None,
)


@asynccontextmanager
async def lifespan(_app: FastAPI):
    yield
    await anon.aclose()


app = FastAPI(title="AnonSession + FastAPI Starter", lifespan=lifespan)


class DraftInput(BaseModel):
    title: str = Field(min_length=1, max_length=140)


class DemoAuthInput(BaseModel):
    user_id: str = Field(min_length=2, max_length=64)


class ClaimInput(BaseModel):
    claim_code: str = Field(min_length=4, max_length=64)


@app.get("/", response_class=HTMLResponse)
async def home() -> str:
    pk = json.dumps(os.environ.get("ANONSESSION_PK", ""))
    api_url = json.dumps(os.environ.get("ANONSESSION_URL", "https://api.anonsession.com"))
    return f"""<!doctype html>
<html lang="en">
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>AnonSession + FastAPI</title></head>
<body style="font-family:system-ui,sans-serif;max-width:680px;margin:40px auto;padding:0 20px;background:#fafafa;color:#111">
  <h1>AnonSession + FastAPI Starter</h1>
  <p style="color:#555">Async Python server verifying guest JWTs locally via JWKS and handling account claims.</p>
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
    import {{ createAnonSessionClient }} from "https://esm.sh/anonsession@0.3.2/client";
    const guest = createAnonSessionClient({{ baseUrl: {api_url}, publishableKey: {pk}, storageKey: "anonsession.fastapi.refresh", autoPow: true }});
    let account = null;
    const $ = (s) => document.querySelector(s);
    const hdrs = async () => (account ? {{}} : {{ Authorization: "Bearer " + (await guest.getAccessToken()) }});
    async function refresh() {{
      const res = await fetch("/api/drafts", {{ headers: await hdrs() }});
      if (!res.ok) throw new Error("Load failed (" + res.status + ")");
      const data = await res.json();
      $("#actor").innerHTML = "Canonical ID: <code>" + data.actor.principal_id + "</code> (" + data.actor.kind + ")";
      $("#drafts").innerHTML = data.drafts.length
        ? data.drafts.map((d) => "<li><strong>" + d.title.replace(/</g, "&lt;") + "</strong></li>").join("")
        : "<li>No drafts yet.</li>";
    }}
    async function init() {{
      account = (await (await fetch("/api/demo-auth")).json()).account;
      $("#authForm").hidden = Boolean(account);
      $("#signOut").hidden = !account;
      if (!account) await guest.ensureSession();
      await refresh();
      $("#status").textContent = account ? "Signed in as " + account.user_id : "Browsing as guest";
    }}
    $("#draftForm").onsubmit = async (e) => {{
      e.preventDefault();
      const title = $("#title").value.trim();
      if (!title) return;
      await fetch("/api/drafts", {{ method: "POST", headers: {{ ...(await hdrs()), "Content-Type": "application/json" }}, body: JSON.stringify({{ title }}) }});
      $("#title").value = "";
      await refresh();
    }};
    $("#authForm").onsubmit = async (e) => {{
      e.preventDefault();
      account = (await (await fetch("/api/demo-auth", {{ method: "POST", headers: {{ "Content-Type": "application/json" }}, body: JSON.stringify({{ user_id: $("#handle").value }}) }})).json()).account;
      if (localStorage.getItem("anonsession.fastapi.refresh")) {{
        const handoff = await guest.startHandoff();
        const claim = await (await fetch("/api/claim-guest", {{ method: "POST", headers: {{ "Content-Type": "application/json" }}, body: JSON.stringify({{ claim_code: handoff.claimCode }}) }})).json();
        await guest.pollHandoff(handoff);
        $("#status").textContent = "Signed in as " + account.user_id + " — " + claim.outcome;
      }}
      $("#authForm").hidden = true;
      $("#signOut").hidden = false;
      await refresh();
    }};
    $("#signOut").onclick = async () => {{
      await fetch("/api/demo-auth", {{ method: "DELETE" }});
      account = null;
      $("#authForm").hidden = false;
      $("#signOut").hidden = true;
      // The client stops after a claim, so start a new guest. Keep one that wasn't claimed.
      if (guest.isClaimed()) await guest.reset();
      await guest.ensureSession();
      await refresh();
      $("#status").textContent = "Signed out — started a fresh guest session";
    }};
    init().catch((err) => {{ $("#status").textContent = err.message; }});
  </script>
</body>
</html>"""


@app.get("/api/demo-auth")
async def demo_auth_get(request: Request) -> dict[str, Any]:
    user = get_signed_in_user(request)
    return {"account": {"provider": user.provider, "user_id": user.user_id} if user else None}


@app.post("/api/demo-auth")
async def demo_auth_post(body: DemoAuthInput, response: Response) -> dict[str, Any]:
    user_id = body.user_id.strip()
    if not HANDLE_RE.match(user_id):
        raise HTTPException(status_code=400, detail="Enter a handle (2-64 letters, digits, _ or -)")
    response.set_cookie(DEMO_COOKIE, user_id, httponly=True, samesite="lax", path="/", max_age=86400)
    return {"account": {"provider": "demo", "user_id": user_id}}


@app.delete("/api/demo-auth")
async def demo_auth_delete(response: Response) -> dict[str, Any]:
    response.delete_cookie(DEMO_COOKIE, path="/")
    return {"account": None}


@app.get("/api/drafts")
async def list_drafts(request: Request) -> dict[str, Any]:
    actor = await anon.resolve(request.headers, get_signed_in_user(request))
    if actor is None:
        raise HTTPException(status_code=401, detail="Unauthorized")
    items = [d for d in reversed(DRAFTS) if d["owner_id"] == actor.principal_id]
    return {
        "actor": {
            "kind": actor.kind,
            "principal_id": actor.principal_id,
            "principal_linked": getattr(actor, "principal_linked", True),
        },
        "drafts": items,
    }


@app.post("/api/drafts", status_code=201)
async def create_draft(body: DraftInput, request: Request) -> dict[str, Any]:
    actor = await anon.resolve(request.headers, get_signed_in_user(request))
    if actor is None:
        raise HTTPException(status_code=401, detail="Unauthorized")
    draft = {
        "id": str(uuid.uuid4()),
        "owner_id": actor.principal_id,
        "title": body.title.strip(),
        "created_at": datetime.now(timezone.utc).isoformat(),
    }
    DRAFTS.append(draft)
    return {"draft": draft}


@app.post("/api/claim-guest")
async def claim_guest(body: ClaimInput, request: Request) -> dict[str, Any]:
    sec_fetch_site = request.headers.get("sec-fetch-site")
    if sec_fetch_site and sec_fetch_site != "same-origin":
        raise HTTPException(status_code=403, detail="Forbidden")
    user = get_signed_in_user(request)
    if user is None:
        raise HTTPException(status_code=401, detail="Sign in required")
    result = await anon.claim(
        None,
        provider=user.provider,
        user_id=user.user_id,
        claim_code=body.claim_code.strip(),
    )
    if result.merged_from_principal_id:
        await move_owner(result.merged_from_principal_id, result.principal_id)
    elif result.outcome == "promoted":
        await move_owner(user.user_id, result.principal_id)
    return {
        "outcome": result.outcome,
        "principal_id": result.principal_id,
        "merged_from_principal_id": result.merged_from_principal_id,
    }


@app.post("/api/webhooks/anonsession", status_code=204)
async def handle_webhook(request: Request) -> Response:
    try:
        event = await anon.handle_webhook(request.headers, await request.body())
    except AnonSessionError as error:
        raise HTTPException(status_code=error.status, detail=str(error)) from error
    if getattr(event, "merged_from_principal_id", None):
        await move_owner(event.merged_from_principal_id, event.principal_id)
    return Response(status_code=204)
