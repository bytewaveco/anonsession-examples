import { PUBLIC_ANONSESSION_PK, PUBLIC_ANONSESSION_URL } from "$app/env/public";
import { createAnonSessionClient, type AnonSessionClient } from "anonsession/client";

const STORAGE_KEY = "anonsession.sveltekit.refresh";

let client: AnonSessionClient | undefined;

/** Call this in the browser only. The server render has no guest storage. */
export function getGuestClient(): AnonSessionClient {
  client ??= createAnonSessionClient({
    baseUrl: PUBLIC_ANONSESSION_URL,
    publishableKey: PUBLIC_ANONSESSION_PK,
    storageKey: STORAGE_KEY,
  });
  return client;
}

/** Links the stored guest to the signed-in account. Returns null when there is no guest. */
export async function claimGuestSession(): Promise<{ outcome: string } | null> {
  const guest = getGuestClient();
  if (!guest.getPrincipalId() && !localStorage.getItem(STORAGE_KEY)) return null;
  const handoff = await guest.startHandoff();
  for (let attempt = 0; attempt < 3; attempt++) {
    // Retry with the same code so an interrupted merge can finish.
    const response = await fetch("/api/claim-guest", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ claimCode: handoff.claimCode }),
    });
    if (response.ok) {
      const claim = (await response.json()) as { outcome: string };
      // Clears the stored guest credentials. The claim is done, so clear them even if this fails.
      await guest.pollHandoff(handoff).catch(() => guest.reset());
      return claim;
    }
    if (response.status < 500 && response.status !== 429) break;
    await new Promise((done) => setTimeout(done, 500 * 2 ** attempt));
  }
  throw new Error("Could not claim the guest session");
}
