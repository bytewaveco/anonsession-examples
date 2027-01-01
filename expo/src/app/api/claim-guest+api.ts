import { getAnonServer } from "@/lib/anon";
import { getSignedInAccount } from "@/lib/auth";

// The account comes from an Authorization header, which other sites cannot send for the user.
export async function POST(request: Request) {
  const account = getSignedInAccount(request);
  if (!account) return Response.json({ error: "Sign in required" }, { status: 401 });
  const body = (await request.json().catch(() => null)) as { claimCode?: unknown } | null;
  const claimCode = typeof body?.claimCode === "string" ? body.claimCode.trim() : "";
  if (!claimCode) {
    return Response.json({ error: "claimCode is required" }, { status: 400 });
  }
  const { outcome, principalId } = await getAnonServer().claim(null, { ...account, claimCode });
  return Response.json({ outcome, principalId });
}
