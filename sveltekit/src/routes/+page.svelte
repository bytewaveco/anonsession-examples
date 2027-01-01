<script lang="ts">
  import { onMount } from "svelte";
  import { claimGuestSession, getGuestClient } from "#lib/guest.ts";
  import type { Account, Actor, Draft } from "#lib/types.ts";

  let account = $state<Account | null>(null);
  let actor = $state<Actor | null>(null);
  let drafts = $state<Draft[]>([]);
  let title = $state("");
  let handle = $state("alice");
  let status = $state("Starting a session…");
  let error = $state("");
  let busy = $state(true);

  // Send the guest token only while signed out.
  async function authHeaders(): Promise<Record<string, string>> {
    if (account) return {};
    return { Authorization: "Bearer " + (await getGuestClient().getAccessToken()) };
  }

  async function refresh() {
    const response = await fetch("/api/drafts", { headers: await authHeaders() });
    if (!response.ok) throw new Error(`Could not load drafts (${response.status})`);
    ({ actor, drafts } = await response.json());
  }

  async function run(action: () => Promise<void>) {
    error = "";
    busy = true;
    try {
      await action();
    } catch (cause) {
      error = cause instanceof Error ? cause.message : "Something went wrong";
    } finally {
      busy = false;
    }
  }

  onMount(() =>
    run(async () => {
      ({ account } = await (await fetch("/api/demo-auth")).json());
      await refresh();
      status = account ? `Signed in as ${account.userId}` : "Browsing as a guest";
    }),
  );

  const saveDraft = () =>
    run(async () => {
      const response = await fetch("/api/drafts", {
        method: "POST",
        headers: { ...(await authHeaders()), "Content-Type": "application/json" },
        body: JSON.stringify({ title }),
      });
      if (!response.ok) throw new Error("Could not save the draft");
      title = "";
      await refresh();
    });

  const signIn = () =>
    run(async () => {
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
      account = result.account;
      await refresh();
      status = `Signed in as ${result.account.userId}` + (claim ? ` (guest ${claim.outcome})` : "");
    });

  const signOut = () =>
    run(async () => {
      await fetch("/api/demo-auth", { method: "DELETE" });
      // The client stops after a claim. Reset it to start a new guest.
      await getGuestClient().reset();
      account = null;
      await refresh();
      status = "Signed out. This is a new guest.";
    });
</script>

<svelte:head>
  <title>AnonSession + SvelteKit</title>
</svelte:head>

<main>
  <h1>AnonSession + SvelteKit</h1>
  <p>Save a draft as a guest, then sign in and keep it.</p>

  <section>
    <p role="status">{status}</p>
    {#if actor}<p>Owner: <code>{actor.principalId}</code> ({actor.kind})</p>{/if}
    {#if error}<p role="alert">{error}</p>{/if}
  </section>

  <form onsubmit={(event) => (event.preventDefault(), saveDraft())}>
    <input bind:value={title} aria-label="Draft title" placeholder="Write a draft" required />
    <button disabled={busy}>Save draft</button>
  </form>

  <section>
    <h2>Drafts ({drafts.length})</h2>
    <ul>
      {#each drafts as draft (draft.id)}<li>{draft.title}</li>{:else}<li>No drafts yet.</li>{/each}
    </ul>
  </section>

  {#if account}
    <button onclick={signOut} disabled={busy}>Sign out</button>
  {:else}
    <form onsubmit={(event) => (event.preventDefault(), signIn())}>
      <input bind:value={handle} aria-label="Demo name" required />
      <button disabled={busy}>Sign in and keep drafts</button>
    </form>
  {/if}
</main>

<style>
  main {
    max-width: 680px;
    margin: 40px auto;
    padding: 0 20px;
    font-family: system-ui, sans-serif;
  }
  form {
    display: flex;
    gap: 8px;
    margin: 20px 0;
  }
  input {
    flex: 1;
    min-width: 0;
  }
  input,
  button {
    padding: 10px 14px;
    font: inherit;
  }
  section {
    padding: 0 16px;
    border: 1px solid #d1d5db;
    border-radius: 12px;
    overflow-wrap: anywhere;
  }
  [role="alert"] {
    color: #b91c1c;
  }
</style>
