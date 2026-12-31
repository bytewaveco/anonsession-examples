import { createAnonSession, type AnonSessionServer } from "anonsession/server";
import { moveOwner } from "./store";

let cached: AnonSessionServer | null = null;

export function getAnonServer(): AnonSessionServer {
  if (cached) return cached;
  const projectId = process.env.ANONSESSION_PROJECT_ID;
  const secretKey = process.env.ANONSESSION_SECRET_KEY;
  if (!projectId || !secretKey) {
    throw new Error("Set ANONSESSION_PROJECT_ID and ANONSESSION_SECRET_KEY in .env");
  }
  cached = createAnonSession({
    baseUrl: process.env.ANONSESSION_URL || "https://api.anonsession.com",
    projectId,
    secretKey,
    webhookSecret: process.env.ANONSESSION_WEBHOOK_SECRET || undefined,
    onPromote: ({ userId, principalId }) => moveOwner(userId, principalId),
    onMerge: ({ fromPrincipalId, toPrincipalId }) => moveOwner(fromPrincipalId, toPrincipalId),
  });
  return cached;
}
