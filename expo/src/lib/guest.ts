import "./crypto";
import { createAnonSessionClient, type TokenStorage } from "anonsession/client";
import * as SecureStore from "expo-secure-store";
import { Platform } from "react-native";

const STORAGE_KEY = "anonsession.expo.refresh";

// Keychain on iOS, Keystore on Android and localStorage on the web.
const storage: TokenStorage =
  Platform.OS === "web"
    ? {
        getItem: (key) => localStorage.getItem(key),
        setItem: (key, value) => localStorage.setItem(key, value),
        removeItem: (key) => localStorage.removeItem(key),
      }
    : {
        getItem: SecureStore.getItemAsync,
        setItem: SecureStore.setItemAsync,
        removeItem: SecureStore.deleteItemAsync,
      };

export const guest = createAnonSessionClient({
  baseUrl: process.env.EXPO_PUBLIC_ANONSESSION_URL || undefined,
  publishableKey: process.env.EXPO_PUBLIC_ANONSESSION_PK!,
  storageKey: STORAGE_KEY,
  storage,
});

/** Links the stored guest to the signed-in account. Returns null when there is no guest. */
export async function claimGuestSession(
  accountHeaders: Record<string, string>,
): Promise<{ outcome: string } | null> {
  if (!guest.getPrincipalId() && !(await storage.getItem(STORAGE_KEY))) return null;
  const handoff = await guest.startHandoff();
  for (let attempt = 0; attempt < 3; attempt++) {
    // Retry with the same code so an interrupted merge can finish.
    const response = await fetch("/api/claim-guest", {
      method: "POST",
      headers: { ...accountHeaders, "Content-Type": "application/json" },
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
