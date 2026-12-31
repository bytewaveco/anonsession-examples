import { json } from "@sveltejs/kit";
import { DEMO_COOKIE, getSignedInAccount, HANDLE } from "#lib/server/auth.ts";
import type { RequestHandler } from "./$types";

export const GET: RequestHandler = ({ cookies }) => json({ account: getSignedInAccount(cookies) });

export const POST: RequestHandler = async ({ request, cookies }) => {
  const body = (await request.json().catch(() => null)) as { userId?: unknown } | null;
  const userId = typeof body?.userId === "string" ? body.userId.trim() : "";
  if (!HANDLE.test(userId)) {
    return json({ error: "Enter a name with 2-64 letters, digits, _ or -" }, { status: 400 });
  }
  cookies.set(DEMO_COOKIE, userId, { path: "/", maxAge: 86400 });
  return json({ account: { provider: "demo", userId } });
};

export const DELETE: RequestHandler = ({ cookies }) => {
  cookies.delete(DEMO_COOKIE, { path: "/" });
  return json({ account: null });
};
