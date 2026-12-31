import { getAnonServer } from "../utils/anon";
import { getSignedInAccount } from "../utils/auth";

export default defineEventHandler(async (event) => {
  const secFetchSite = getRequestHeader(event, "sec-fetch-site");
  if (secFetchSite && secFetchSite !== "same-origin") {
    throw createError({ statusCode: 403, statusMessage: "Forbidden" });
  }
  const account = getSignedInAccount(event);
  if (!account) throw createError({ statusCode: 401, statusMessage: "Sign in required" });
  const body = await readBody<{ claimCode?: unknown }>(event).catch(() => null);
  if (!body || typeof body.claimCode !== "string" || !body.claimCode.trim()) {
    throw createError({ statusCode: 400, statusMessage: "claimCode is required" });
  }
  const result = await getAnonServer(event).claim(null, {
    provider: account.provider,
    userId: account.userId,
    claimCode: body.claimCode.trim(),
  });
  return {
    outcome: result.outcome,
    principalId: result.principalId,
    mergedFromPrincipalId: result.mergedFromPrincipalId ?? null,
  };
});
