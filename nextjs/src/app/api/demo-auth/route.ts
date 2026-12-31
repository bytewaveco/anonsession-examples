import { NextResponse } from "next/server";
import { DEMO_AUTH_COOKIE, getSignedInAccount } from "@/lib/auth";

export async function GET() {
  const account = await getSignedInAccount();
  return NextResponse.json({ account });
}

export async function POST(request: Request) {
  const body = (await request.json().catch(() => null)) as { userId?: unknown } | null;
  const userId = typeof body?.userId === "string" ? body.userId.trim() : "";
  if (!/^[a-zA-Z0-9_-]{2,64}$/.test(userId)) {
    return NextResponse.json({ error: "Enter a handle (2-64 letters, digits, _ or -)" }, { status: 400 });
  }
  const response = NextResponse.json({ account: { provider: "demo", userId } });
  response.cookies.set(DEMO_AUTH_COOKIE, userId, {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 86400,
  });
  return response;
}

export async function DELETE() {
  const response = NextResponse.json({ account: null });
  response.cookies.delete(DEMO_AUTH_COOKIE);
  return response;
}
