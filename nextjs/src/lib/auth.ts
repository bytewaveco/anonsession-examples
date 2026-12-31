import { cookies } from "next/headers";

export interface SignedInAccount {
  provider: string;
  userId: string;
  email?: string;
}

const DEMO_COOKIE = "starter_demo_user";

/**
 * Replace this helper with your real auth provider session lookup:
 *
 * WorkOS AuthKit:
 *   const { user } = await withAuth();
 *   return user ? { provider: "workos", userId: user.id, email: user.email } : null;
 *
 * Clerk:
 *   const { userId } = await auth();
 *   return userId ? { provider: "clerk", userId } : null;
 */
export async function getSignedInAccount(): Promise<SignedInAccount | null> {
  const store = await cookies();
  const userId = store.get(DEMO_COOKIE)?.value?.trim();
  if (!userId || !/^[a-zA-Z0-9_-]{2,64}$/.test(userId)) return null;
  return { provider: "demo", userId };
}

export const DEMO_AUTH_COOKIE = DEMO_COOKIE;
