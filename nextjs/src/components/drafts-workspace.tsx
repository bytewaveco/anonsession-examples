"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import { claimGuestSession, getGuestClient } from "@/lib/guest";

interface Draft {
  id: string;
  ownerId: string;
  title: string;
  createdAt: string;
}

interface Actor {
  kind: "anonymous" | "authenticated";
  principalId: string;
  principalLinked: boolean;
}

export function DraftsWorkspace() {
  const [account, setAccount] = useState<{ provider: string; userId: string } | null>(null);
  const [actor, setActor] = useState<Actor | null>(null);
  const [drafts, setDrafts] = useState<Draft[]>([]);
  const [title, setTitle] = useState("");
  const [handle, setHandle] = useState("alice");
  const [status, setStatus] = useState("Initializing session...");
  const [error, setError] = useState("");

  const authHeaders = useCallback(async (signedIn: boolean) => {
    const headers: Record<string, string> = {};
    // Only send the guest Bearer header while signed out (important for Clerk and cookie auth).
    if (!signedIn) {
      const token = await getGuestClient().getAccessToken();
      headers.Authorization = "Bearer " + token;
    }
    return headers;
  }, []);

  const refresh = useCallback(
    async (signedIn: boolean) => {
      const headers = await authHeaders(signedIn);
      const res = await fetch("/api/drafts", { headers });
      if (!res.ok) throw new Error("Could not load drafts (" + res.status + ")");
      const data = (await res.json()) as { actor: Actor; drafts: Draft[] };
      setActor(data.actor);
      setDrafts(data.drafts);
    },
    [authHeaders],
  );

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const authRes = await fetch("/api/demo-auth");
        const { account: existing } = (await authRes.json()) as {
          account: { provider: string; userId: string } | null;
        };
        if (!active) return;
        setAccount(existing);
        if (!existing) {
          await getGuestClient().ensureSession();
        }
        await refresh(Boolean(existing));
        if (active) setStatus(existing ? `Signed in as ${existing.userId}` : "Browsing as guest");
      } catch (err) {
        if (active) setError(err instanceof Error ? err.message : "Failed to initialize");
      }
    })();
    return () => {
      active = false;
    };
  }, [refresh]);

  async function onCreateDraft(e: FormEvent) {
    e.preventDefault();
    if (!title.trim()) return;
    setError("");
    try {
      const headers = await authHeaders(Boolean(account));
      headers["Content-Type"] = "application/json";
      const res = await fetch("/api/drafts", {
        method: "POST",
        headers,
        body: JSON.stringify({ title }),
      });
      if (!res.ok) throw new Error("Could not save draft");
      setTitle("");
      await refresh(Boolean(account));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not save draft");
    }
  }

  async function onSignInAndClaim(e: FormEvent) {
    e.preventDefault();
    setError("");
    try {
      const res = await fetch("/api/demo-auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId: handle }),
      });
      const data = (await res.json()) as {
        account?: { provider: string; userId: string };
        error?: string;
      };
      if (!res.ok || !data.account) throw new Error(data.error || "Sign-in failed");
      setAccount(data.account);
      const claim = await claimGuestSession();
      await refresh(true);
      setStatus(
        claim
          ? `Signed in as ${data.account.userId} — guest session ${claim.outcome} (${claim.principalId})`
          : `Signed in as ${data.account.userId}`,
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : "Claim failed");
    }
  }

  async function onSignOut() {
    setError("");
    await fetch("/api/demo-auth", { method: "DELETE" });
    setAccount(null);
    // The client stops after a claim, so start a new guest. Keep one that wasn't claimed.
    if (getGuestClient().isClaimed()) await getGuestClient().reset();
    await getGuestClient().ensureSession();
    await refresh(false);
    setStatus("Signed out — started a fresh guest session");
  }

  return (
    <main style={{ maxWidth: 680, margin: "40px auto", padding: "0 20px" }}>
      <h1 style={{ fontSize: 28, marginBottom: 8 }}>AnonSession + Next.js Starter</h1>
      <p style={{ color: "#555", marginTop: 0 }}>
        Save drafts before signing up, then sign in to promote or merge your guest session.
      </p>

      <section style={{ background: "#fff", border: "1px solid #e5e7eb", borderRadius: 12, padding: 16, marginBottom: 20 }}>
        <div><strong>Status:</strong> {status}</div>
        {actor && (
          <div style={{ marginTop: 6, fontSize: 14, color: "#444" }}>
            Canonical ID: <code>{actor.principalId}</code> ({actor.kind})
          </div>
        )}
        {error && <p style={{ color: "#b91c1c", marginBottom: 0 }}>{error}</p>}
      </section>

      <form onSubmit={onCreateDraft} style={{ display: "flex", gap: 8, marginBottom: 20 }}>
        <input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Write a guest draft..."
          style={{ flex: 1, padding: "10px 12px", borderRadius: 8, border: "1px solid #d1d5db" }}
        />
        <button type="submit" style={{ padding: "10px 16px", borderRadius: 8, border: 0, background: "#6545ed", color: "#fff", cursor: "pointer" }}>
          Save draft
        </button>
      </form>

      <section style={{ background: "#fff", border: "1px solid #e5e7eb", borderRadius: 12, padding: 16, marginBottom: 20 }}>
        <h2 style={{ marginTop: 0, fontSize: 18 }}>Drafts ({drafts.length})</h2>
        {drafts.length === 0 ? (
          <p style={{ color: "#666", marginBottom: 0 }}>No drafts yet. Create one above before signing in.</p>
        ) : (
          <ul style={{ paddingLeft: 18, marginBottom: 0 }}>
            {drafts.map((d) => (
              <li key={d.id} style={{ marginBottom: 6 }}>
                <strong>{d.title}</strong>{" "}
                <span style={{ color: "#666", fontSize: 12 }}>(owner: <code>{d.ownerId}</code>)</span>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section style={{ background: "#fff", border: "1px solid #e5e7eb", borderRadius: 12, padding: 16 }}>
        <h2 style={{ marginTop: 0, fontSize: 18 }}>Account upgrade (promote / merge)</h2>
        {!account ? (
          <form onSubmit={onSignInAndClaim} style={{ display: "flex", gap: 8 }}>
            <input
              value={handle}
              onChange={(e) => setHandle(e.target.value)}
              placeholder="Demo user handle (e.g. alice)"
              style={{ flex: 1, padding: "10px 12px", borderRadius: 8, border: "1px solid #d1d5db" }}
            />
            <button type="submit" style={{ padding: "10px 16px", borderRadius: 8, border: 0, background: "#111", color: "#fff", cursor: "pointer" }}>
              Sign in & claim drafts
            </button>
          </form>
        ) : (
          <button onClick={onSignOut} style={{ padding: "10px 16px", borderRadius: 8, border: "1px solid #d1d5db", background: "#fff", cursor: "pointer" }}>
            Sign out (test returning-user merge)
          </button>
        )}
      </section>
    </main>
  );
}
