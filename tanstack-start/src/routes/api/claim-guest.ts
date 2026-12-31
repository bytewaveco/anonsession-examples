import { createFileRoute } from "@tanstack/react-router";
import { getAnonServer } from "../../lib/anon";
import { getSignedInAccount } from "../../lib/auth";

export const Route = createFileRoute("/api/claim-guest")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const secFetchSite = request.headers.get("Sec-Fetch-Site");
        if (secFetchSite && secFetchSite !== "same-origin") {
          return Response.json({ error: "Forbidden" }, { status: 403 });
        }
        const account = getSignedInAccount(request);
        if (!account) return Response.json({ error: "Sign in required" }, { status: 401 });
        const body = (await request.json().catch(() => null)) as { claimCode?: unknown } | null;
        if (!body || typeof body.claimCode !== "string" || !body.claimCode.trim()) {
          return Response.json({ error: "claimCode is required" }, { status: 400 });
        }
        const result = await getAnonServer().claim(null, {
          provider: account.provider,
          userId: account.userId,
          claimCode: body.claimCode.trim(),
        });
        return Response.json({
          outcome: result.outcome,
          principalId: result.principalId,
          mergedFromPrincipalId: result.mergedFromPrincipalId ?? null,
        });
      },
    },
  },
});
