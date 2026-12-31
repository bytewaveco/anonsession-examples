import { createAnonSessionClient, type AnonSessionClient } from "anonsession/client";

const STORAGE_KEY = "anonsession.tanstack.refresh";

let client: AnonSessionClient | null = null;
let inflightClaim: Promise<{ outcome: string; principalId: string }> | undefined;

export function getGuestClient(): AnonSessionClient {
  if (client) return client;
  const publishableKey = import.meta.env.VITE_ANONSESSION_PK;
  if (!publishableKey) {
    throw new Error("Set VITE_ANONSESSION_PK in .env");
  }
  client = createAnonSessionClient({
    publishableKey,
    storageKey: STORAGE_KEY,
    autoPow: true,
  });
  return client;
}

export function claimGuestSession() {
  if (typeof window === "undefined" || !window.localStorage.getItem(STORAGE_KEY)) return undefined;
  inflightClaim ??= redeem().finally(() => {
    inflightClaim = undefined;
  });
  return inflightClaim;
}

async function redeem(): Promise<{ outcome: string; principalId: string }> {
  const guest = getGuestClient();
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
