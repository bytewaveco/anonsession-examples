import { cookies } from "next/headers";
import type { Account } from "./types";

export const DEMO_COOKIE = "starter_demo_user";
export const HANDLE = /^[a-zA-Z0-9_-]{2,64}$/;

/**
 * Demo sign-in that trusts any name. Replace it with your provider's verified session,
 * such as Clerk: `const { userId } = await auth()`.
 */
export async function getSignedInAccount(): Promise<Account | null> {
  const userId = (await cookies()).get(DEMO_COOKIE)?.value;
  return userId && HANDLE.test(userId) ? { provider: "demo", userId } : null;
}
