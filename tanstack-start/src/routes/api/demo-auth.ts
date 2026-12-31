import { createFileRoute } from "@tanstack/react-router";
import { DEMO_AUTH_COOKIE, getSignedInAccount } from "../../lib/auth";

export const Route = createFileRoute("/api/demo-auth")({
  server: {
    handlers: {
      GET: async ({ request }) => Response.json({ account: getSignedInAccount(request) }),
      POST: async ({ request }) => {
        const body = (await request.json().catch(() => null)) as { userId?: unknown } | null;
        const userId = typeof body?.userId === "string" ? body.userId.trim() : "";
        if (!/^[a-zA-Z0-9_-]{2,64}$/.test(userId)) {
          return Response.json(
            { error: "Enter a handle (2-64 letters, digits, _ or -)" },
            { status: 400 },
          );
        }
        return Response.json(
          { account: { provider: "demo", userId } },
          {
            headers: {
              "Set-Cookie": `${DEMO_AUTH_COOKIE}=${encodeURIComponent(userId)}; Path=/; HttpOnly; SameSite=Lax; Max-Age=86400`,
            },
          },
        );
      },
      DELETE: async () =>
        Response.json(
          { account: null },
          {
            headers: {
              "Set-Cookie": `${DEMO_AUTH_COOKIE}=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0`,
            },
          },
        ),
    },
  },
});
