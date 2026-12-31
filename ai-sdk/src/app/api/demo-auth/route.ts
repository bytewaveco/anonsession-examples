import { cookies } from "next/headers";
import { DEMO_COOKIE, getSignedInAccount, HANDLE } from "@/lib/auth";

export async function GET() {
  return Response.json({ account: await getSignedInAccount() });
}

export async function POST(request: Request) {
  const body = (await request.json().catch(() => null)) as { userId?: unknown } | null;
  const userId = typeof body?.userId === "string" ? body.userId.trim() : "";
  if (!HANDLE.test(userId)) {
    return Response.json(
      { error: "Enter a name with 2-64 letters, digits, _ or -" },
      { status: 400 },
    );
  }
  (await cookies()).set(DEMO_COOKIE, userId, {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 86400,
  });
  return Response.json({ account: { provider: "demo", userId } });
}

export async function DELETE() {
  (await cookies()).delete(DEMO_COOKIE);
  return Response.json({ account: null });
}
