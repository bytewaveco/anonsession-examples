import { createAnonSessionClient, type AnonSessionClient } from "anonsession/client";

const STORAGE_KEY = "anonsession.nuxt.starter.refresh";

let client: AnonSessionClient | null = null;
let inflightClaim: Promise<{ outcome: string; principalId: string }> | undefined;

export function useGuestSession() {
  const config = useRuntimeConfig();

  function getClient(): AnonSessionClient {
    if (client) return client;
    const pk = config.public.anonsessionPk;
    if (!pk) {
      throw new Error("Set NUXT_PUBLIC_ANONSESSION_PK in .env");
    }
    client = createAnonSessionClient({
      publishableKey: pk,
      storageKey: STORAGE_KEY,
      autoPow: true,
    });
    return client;
  }

  function hasStoredSession(): boolean {
    if (!import.meta.client) return false;
    return Boolean(window.localStorage.getItem(STORAGE_KEY));
  }

  function claimGuest() {
    if (!hasStoredSession()) return undefined;
    inflightClaim ??= redeem().finally(() => {
      inflightClaim = undefined;
    });
    return inflightClaim;
  }

  async function redeem(): Promise<{ outcome: string; principalId: string }> {
    const guest = getClient();
    const handoff = await guest.startHandoff();
    for (let attempt = 0; attempt < 3; attempt++) {
      const response = await fetch("/api/claim-guest", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ claimCode: handoff.claimCode }),
      });
      if (response.ok) {
        const data = (await response.json()) as { outcome: string; principalId: string };
        await guest.pollHandoff(handoff);
        return data;
      }
      await new Promise((done) => setTimeout(done, 500 * 2 ** attempt));
    }
    throw new Error("Could not claim guest session");
  }

  return { getClient, hasStoredSession, claimGuest };
}
