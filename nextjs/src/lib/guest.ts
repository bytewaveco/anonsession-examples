"use client";

import { createAnonSessionClient, type AnonSessionClient } from "anonsession/client";

const STORAGE_KEY = "anonsession.starter.refresh";

let client: AnonSessionClient | null = null;
let inflightClaim: Promise<{ outcome: string; principalId: string }> | undefined;

export function getGuestClient(): AnonSessionClient {
  if (client) return client;
  const publishableKey = process.env.NEXT_PUBLIC_ANONSESSION_PK;
  if (!publishableKey) {
    throw new Error("Set NEXT_PUBLIC_ANONSESSION_PK in .env.local");
  }
  client = createAnonSessionClient({
    publishableKey,
    storageKey: STORAGE_KEY,
    autoPow: true,
  });
  return client;
}

export function hasStoredGuestSession(): boolean {
  if (typeof window === "undefined") return false;
  return Boolean(window.localStorage.getItem(STORAGE_KEY));
}

export function claimGuestSession() {
  if (!hasStoredGuestSession()) return undefined;
  inflightClaim ??= redeem().finally(() => {
    inflightClaim = undefined;
  });
  return inflightClaim;
}

async function redeem(): Promise<{ outcome: string; principalId: string }> {
  const guest = getGuestClient();
  const handoff = await guest.startHandoff();
  for (let attempt = 0; attempt < 3; attempt++) {
    // Reuse the same claimCode on retry so an interrupted merge can replay safely.
    const response = await fetch("/api/claim-guest", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ claimCode: handoff.claimCode }),
    });
    if (response.ok) {
      const data = (await response.json()) as { outcome: string; principalId: string };
      // Clears local guest credentials once redeemed.
      await guest.pollHandoff(handoff);
      return data;
    }
    await new Promise((done) => setTimeout(done, 500 * 2 ** attempt));
  }
  throw new Error("Could not claim guest session");
}
