"use client";

import { useEffect, useState, type FormEvent } from "react";
import { claimGuestSession, getGuestClient } from "@/lib/guest";
import type { Account, Actor, Chat } from "@/lib/types";
import { ChatPanel } from "./chat-panel";

interface Loaded {
  account: Account | null;
  actor: Actor;
  chats: Chat[];
}

// Send the guest token only while signed out.
async function authHeaders(signedIn: boolean): Promise<Record<string, string>> {
  if (signedIn) return {};
  return { Authorization: "Bearer " + (await getGuestClient().getAccessToken()) };
}

async function load(signedIn: boolean): Promise<Loaded> {
  const response = await fetch("/api/chats", { headers: await authHeaders(signedIn) });
  if (!response.ok) throw new Error(`Could not load chats (${response.status})`);
  return response.json();
}

export function ChatApp() {
  const [data, setData] = useState<Loaded>();
  const [chatId, setChatId] = useState("");
  const [handle, setHandle] = useState("alice");
  const [note, setNote] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function run(action: () => Promise<void>) {
    setError("");
    setBusy(true);
    try {
      await action();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Something went wrong");
    } finally {
      setBusy(false);
    }
  }

  useEffect(() => {
    void run(async () => {
      const { account } = await (await fetch("/api/demo-auth")).json();
      const loaded = await load(Boolean(account));
      setData(loaded);
      setChatId(loaded.chats[0]?.id ?? crypto.randomUUID());
    });
  }, []);

  function signIn(event: FormEvent) {
    event.preventDefault();
    void run(async () => {
      const response = await fetch("/api/demo-auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId: handle }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error);
      const claim = await claimGuestSession().catch(async (cause) => {
        // Stay a guest, so signing in again retries the claim.
        await fetch("/api/demo-auth", { method: "DELETE" });
        throw cause;
      });
      setData(await load(true));
      setNote(claim ? `Guest ${claim.outcome}` : "");
    });
  }

  function signOut() {
    void run(async () => {
      await fetch("/api/demo-auth", { method: "DELETE" });
      // The client stops after a claim. Reset it to start a new guest.
      await getGuestClient().reset();
      setData(await load(false));
      setChatId(crypto.randomUUID());
      setNote("Signed out. This is a new guest.");
    });
  }

  if (!data) return <main>{error ? <p role="alert">{error}</p> : <p>Starting a session…</p>}</main>;

  const { account, actor, chats } = data;
  return (
    <main>
      <h1>AnonSession + AI SDK</h1>
      <p>Chat as a guest, then sign in and keep the conversation.</p>
      <section>
        <p role="status">
          {account ? `Signed in as ${account.userId}` : "Browsing as a guest"}
          {note && ` (${note})`}
        </p>
        <p>
          Owner: <code>{`${actor.principalId} (${actor.kind})`}</code>
        </p>
        {error && <p role="alert">{error}</p>}
      </section>

      <h2>Chats</h2>
      <nav aria-label="Chats">
        {chats.map((chat) => (
          <button
            key={chat.id}
            aria-current={chat.id === chatId}
            onClick={() => setChatId(chat.id)}
          >
            {chat.messages[0]?.parts
              .map((part) => (part.type === "text" ? part.text : ""))
              .join("")
              .slice(0, 48)}
          </button>
        ))}
        <button onClick={() => setChatId(crypto.randomUUID())}>New chat</button>
      </nav>

      <ChatPanel
        key={chatId}
        id={chatId}
        initialMessages={chats.find((chat) => chat.id === chatId)?.messages ?? []}
        disabled={busy}
        getHeaders={() => authHeaders(Boolean(account))}
        onSaved={() => run(async () => setData(await load(Boolean(account))))}
      />

      {account ? (
        <button onClick={signOut} disabled={busy}>Sign out</button>
      ) : (
        <form onSubmit={signIn}>
          <input
            aria-label="Demo name"
            value={handle}
            onChange={(event) => setHandle(event.target.value)}
            required
          />
          <button disabled={busy}>Sign in and keep chats</button>
        </form>
      )}
    </main>
  );
}
