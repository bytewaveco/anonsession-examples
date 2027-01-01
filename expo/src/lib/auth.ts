import type { Account } from "./types";

/**
 * Demo sign-in that trusts any name. Replace it with your provider's verified token,
 * such as Clerk: verify the Bearer token from `getToken()` and return its `sub`.
 */
export function getSignedInAccount(request: Request): Account | null {
  const userId = /^Demo ([a-zA-Z0-9_-]{2,64})$/.exec(
    request.headers.get("Authorization") ?? "",
  )?.[1];
  return userId ? { provider: "demo", userId } : null;
}
