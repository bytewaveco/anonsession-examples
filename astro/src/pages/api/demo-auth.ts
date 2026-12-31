import type { APIRoute } from "astro";
import { DEMO_COOKIE, getSignedInAccount, HANDLE } from "../../lib/auth";

export const GET: APIRoute = ({ cookies }) =>
  Response.json({ account: getSignedInAccount(cookies) });

export const POST: APIRoute = async ({ request, cookies }) => {
  const body = (await request.json().catch(() => null)) as { userId?: unknown } | null;
  const userId = typeof body?.userId === "string" ? body.userId.trim() : "";
  if (!HANDLE.test(userId)) {
    return Response.json(
      { error: "Enter a name with 2-64 letters, digits, _ or -" },
      { status: 400 },
    );
  }
  cookies.set(DEMO_COOKIE, userId, { httpOnly: true, sameSite: "lax", path: "/", maxAge: 86400 });
  return Response.json({ account: { provider: "demo", userId } });
};

export const DELETE: APIRoute = ({ cookies }) => {
  cookies.delete(DEMO_COOKIE, { path: "/" });
  return Response.json({ account: null });
};
