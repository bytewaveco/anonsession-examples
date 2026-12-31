import type { H3Event } from "h3";

export interface SignedInAccount {
  provider: string;
  userId: string;
}

export const DEMO_AUTH_COOKIE = "starter_demo_user";

/**
 * Replace this helper with your real auth provider session lookup
 * (nuxt-auth-utils, WorkOS, Clerk, Auth0, Better Auth, Supabase, etc.).
 */
export function getSignedInAccount(event: H3Event): SignedInAccount | null {
  const userId = getCookie(event, DEMO_AUTH_COOKIE)?.trim();
  if (!userId || !/^[a-zA-Z0-9_-]{2,64}$/.test(userId)) return null;
  return { provider: "demo", userId };
}
