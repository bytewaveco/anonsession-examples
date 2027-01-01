import type { APIRoute } from "astro";
import { anon } from "../../lib/anon";
import { getSignedInAccount } from "../../lib/auth";

export const POST: APIRoute = async ({ request, cookies }) => {
  // Only your own pages may attach guest work to an account.
  if (request.headers.get("Sec-Fetch-Site") !== "same-origin") {
    return Response.json({ error: "Forbidden" }, { status: 403 });
  }
  const account = getSignedInAccount(cookies);
  if (!account) return Response.json({ error: "Sign in required" }, { status: 401 });
  const body = (await request.json().catch(() => null)) as { claimCode?: unknown } | null;
  const claimCode = typeof body?.claimCode === "string" ? body.claimCode.trim() : "";
  if (!claimCode) {
    return Response.json({ error: "claimCode is required" }, { status: 400 });
  }
  const { outcome, principalId } = await anon.claim(null, { ...account, claimCode });
  return Response.json({ outcome, principalId });
};
