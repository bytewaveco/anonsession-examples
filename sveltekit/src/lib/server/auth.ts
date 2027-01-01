import type { Cookies } from "@sveltejs/kit";
import type { Account } from "#lib/types.ts";

export const DEMO_COOKIE = "starter_demo_user";
export const HANDLE = /^[a-zA-Z0-9_-]{2,64}$/;

/**
 * Demo sign-in that trusts any name. Replace it with your provider's verified session,
 * such as Auth.js: `const session = await event.locals.auth()`.
 */
export function getSignedInAccount(cookies: Cookies): Account | null {
  const userId = cookies.get(DEMO_COOKIE);
  return userId && HANDLE.test(userId) ? { provider: "demo", userId } : null;
}
