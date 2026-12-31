import { NextResponse } from "next/server";
import { getAnonServer } from "@/lib/anon";
import { getSignedInAccount } from "@/lib/auth";

export async function POST(request: Request) {
  // Only same-origin pages may attach a guest session to the signed-in account.
  const secFetchSite = request.headers.get("Sec-Fetch-Site");
  if (secFetchSite && secFetchSite !== "same-origin") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  const account = await getSignedInAccount();
  if (!account) return NextResponse.json({ error: "Sign in required" }, { status: 401 });
  const body = (await request.json().catch(() => null)) as { claimCode?: unknown } | null;
  if (!body || typeof body.claimCode !== "string" || !body.claimCode.trim()) {
    return NextResponse.json({ error: "claimCode is required" }, { status: 400 });
  }
  const result = await getAnonServer().claim(null, {
    provider: account.provider,
    userId: account.userId,
    claimCode: body.claimCode.trim(),
  });
  return NextResponse.json({
    outcome: result.outcome,
    principalId: result.principalId,
    mergedFromPrincipalId: result.mergedFromPrincipalId ?? null,
  });
}
