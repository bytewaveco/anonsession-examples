import { json } from "@sveltejs/kit";
import { anon } from "#lib/server/anon.ts";
import { getSignedInAccount } from "#lib/server/auth.ts";
import type { RequestHandler } from "./$types";

export const POST: RequestHandler = async ({ request, cookies }) => {
  // Only your own pages may attach guest work to an account.
  if (request.headers.get("Sec-Fetch-Site") !== "same-origin") {
    return json({ error: "Forbidden" }, { status: 403 });
  }
  const account = getSignedInAccount(cookies);
  if (!account) return json({ error: "Sign in required" }, { status: 401 });
  const body = (await request.json().catch(() => null)) as { claimCode?: unknown } | null;
  const claimCode = typeof body?.claimCode === "string" ? body.claimCode.trim() : "";
  if (!claimCode) {
    return json({ error: "claimCode is required" }, { status: 400 });
  }
  const { outcome, principalId } = await anon.claim(null, { ...account, claimCode });
  return json({ outcome, principalId });
};
