export interface SignedInAccount {
  provider: string;
  userId: string;
}

export const DEMO_AUTH_COOKIE = "starter_demo_user";

export function getSignedInAccount(request: Request): SignedInAccount | null {
  const cookieHeader = request.headers.get("cookie") ?? "";
  const match = cookieHeader
    .split(";")
    .map((s) => s.trim())
    .find((s) => s.startsWith(DEMO_AUTH_COOKIE + "="));
  const userId = match ? decodeURIComponent(match.slice(DEMO_AUTH_COOKIE.length + 1)).trim() : "";
  if (!userId || !/^[a-zA-Z0-9_-]{2,64}$/.test(userId)) return null;
  return { provider: "demo", userId };
}
