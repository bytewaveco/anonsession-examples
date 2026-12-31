import { getAnonServer } from "@/lib/anon";
import { getSignedInAccount } from "@/lib/auth";

export async function POST(request: Request) {
  // Only your own pages may attach guest work to an account.
  if (request.headers.get("Sec-Fetch-Site") !== "same-origin") {
    return Response.json({ error: "Forbidden" }, { status: 403 });
  }
  const account = await getSignedInAccount();
  if (!account) return Response.json({ error: "Sign in required" }, { status: 401 });
  const body = (await request.json().catch(() => null)) as { claimCode?: unknown } | null;
  if (typeof body?.claimCode !== "string") {
    return Response.json({ error: "claimCode is required" }, { status: 400 });
  }
  const { outcome, principalId } = await getAnonServer().claim(null, {
    ...account,
    claimCode: body.claimCode,
  });
  return Response.json({ outcome, principalId });
}
