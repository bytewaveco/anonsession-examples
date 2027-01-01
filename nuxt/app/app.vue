<script setup lang="ts">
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

const { getClient, claimGuest } = useGuestSession();
const account = ref<{ provider: string; userId: string } | null>(null);
const actor = ref<Actor | null>(null);
const drafts = ref<Draft[]>([]);
const title = ref("");
const handle = ref("alice");
const status = ref("Initializing session...");
const error = ref("");

async function authHeaders(signedIn: boolean): Promise<Record<string, string>> {
  if (signedIn) return {};
  const token = await getClient().getAccessToken();
  return { Authorization: "Bearer " + token };
}

async function refresh(signedIn: boolean) {
  const headers = await authHeaders(signedIn);
  const data = await $fetch<{ actor: Actor; drafts: Draft[] }>("/api/drafts", { headers });
  actor.value = data.actor;
  drafts.value = data.drafts;
}

onMounted(async () => {
  try {
    const authRes = await $fetch<{ account: { provider: string; userId: string } | null }>("/api/demo-auth");
    account.value = authRes.account;
    if (!authRes.account) {
      await getClient().ensureSession();
    }
    await refresh(Boolean(authRes.account));
    status.value = authRes.account ? `Signed in as ${authRes.account.userId}` : "Browsing as guest";
  } catch (err) {
    error.value = err instanceof Error ? err.message : "Failed to initialize";
  }
});

async function onCreateDraft() {
  if (!title.value.trim()) return;
  error.value = "";
  try {
    const headers = await authHeaders(Boolean(account.value));
    await $fetch("/api/drafts", {
      method: "POST",
      headers,
      body: { title: title.value },
    });
    title.value = "";
    await refresh(Boolean(account.value));
  } catch (err) {
    error.value = err instanceof Error ? err.message : "Could not save draft";
  }
}

async function onSignInAndClaim() {
  error.value = "";
  try {
    const res = await $fetch<{ account: { provider: string; userId: string } }>("/api/demo-auth", {
      method: "POST",
      body: { userId: handle.value },
    });
    account.value = res.account;
    const claim = await claimGuest();
    await refresh(true);
    status.value = claim
      ? `Signed in as ${res.account.userId} — guest session ${claim.outcome} (${claim.principalId})`
      : `Signed in as ${res.account.userId}`;
  } catch (err) {
    error.value = err instanceof Error ? err.message : "Claim failed";
  }
}

async function onSignOut() {
  error.value = "";
  await $fetch("/api/demo-auth", { method: "DELETE" });
  account.value = null;
  // The client stops after a claim, so start a new guest. Keep one that wasn't claimed.
  if (getClient().isClaimed()) await getClient().reset();
  await getClient().ensureSession();
  await refresh(false);
  status.value = "Signed out — started a fresh guest session";
}
</script>

<template>
  <main style="max-width: 680px; margin: 40px auto; padding: 0 20px; font-family: system-ui, sans-serif; color: #111">
    <h1 style="font-size: 28px; margin-bottom: 8px">AnonSession + Nuxt 4 Starter</h1>
    <p style="color: #555; margin-top: 0">
      Save drafts before signing up, then sign in to promote or merge your guest session.
    </p>

    <section style="background: #fff; border: 1px solid #e5e7eb; border-radius: 12px; padding: 16px; margin-bottom: 20px">
      <div><strong>Status:</strong> {{ status }}</div>
      <div v-if="actor" style="margin-top: 6px; font-size: 14px; color: #444">
        Canonical ID: <code>{{ actor.principalId }}</code> ({{ actor.kind }})
      </div>
      <p v-if="error" style="color: #b91c1c; margin-bottom: 0">{{ error }}</p>
    </section>

    <form style="display: flex; gap: 8px; margin-bottom: 20px" @submit.prevent="onCreateDraft">
      <input
        v-model="title"
        placeholder="Write a guest draft..."
        style="flex: 1; padding: 10px 12px; border-radius: 8px; border: 1px solid #d1d5db"
      />
      <button type="submit" style="padding: 10px 16px; border-radius: 8px; border: 0; background: #6545ed; color: #fff; cursor: pointer">
        Save draft
      </button>
    </form>

    <section style="background: #fff; border: 1px solid #e5e7eb; border-radius: 12px; padding: 16px; margin-bottom: 20px">
      <h2 style="margin-top: 0; font-size: 18px">Drafts ({{ drafts.length }})</h2>
      <p v-if="drafts.length === 0" style="color: #666; margin-bottom: 0">
        No drafts yet. Create one above before signing in.
      </p>
      <ul v-else style="padding-left: 18px; margin-bottom: 0">
        <li v-for="d in drafts" :key="d.id" style="margin-bottom: 6px">
          <strong>{{ d.title }}</strong>
          <span style="color: #666; font-size: 12px"> (owner: <code>{{ d.ownerId }}</code>)</span>
        </li>
      </ul>
    </section>

    <section style="background: #fff; border: 1px solid #e5e7eb; border-radius: 12px; padding: 16px">
      <h2 style="margin-top: 0; font-size: 18px">Account upgrade (promote / merge)</h2>
      <form v-if="!account" style="display: flex; gap: 8px" @submit.prevent="onSignInAndClaim">
        <input
          v-model="handle"
          placeholder="Demo user handle (e.g. alice)"
          style="flex: 1; padding: 10px 12px; border-radius: 8px; border: 1px solid #d1d5db"
        />
        <button type="submit" style="padding: 10px 16px; border-radius: 8px; border: 0; background: #111; color: #fff; cursor: pointer">
          Sign in &amp; claim drafts
        </button>
      </form>
      <button
        v-else
        style="padding: 10px 16px; border-radius: 8px; border: 1px solid #d1d5db; background: #fff; cursor: pointer"
        @click="onSignOut"
      >
        Sign out (test returning-user merge)
      </button>
    </section>
  </main>
</template>
