import { createAnonSession, type AnonSessionServer } from "anonsession/server";
import { moveOwner } from "./store";

let cached: AnonSessionServer | null = null;

export function getAnonServer(): AnonSessionServer {
  if (cached) return cached;
  const projectId = process.env.ANONSESSION_PROJECT_ID;
  const secretKey = process.env.ANONSESSION_SECRET_KEY;
  if (!projectId || !secretKey) {
    throw new Error("Set ANONSESSION_PROJECT_ID and ANONSESSION_SECRET_KEY in .env.local");
  }
  cached = createAnonSession({
    baseUrl: process.env.ANONSESSION_URL || "https://api.anonsession.com",
    projectId,
    secretKey,
    webhookSecret: process.env.ANONSESSION_WEBHOOK_SECRET || undefined,
    // First claim: move any pre-existing rows saved under the provider's userId.
    onPromote: ({ userId, principalId }) => moveOwner(userId, principalId),
    // Returning account: move the guest's rows to the surviving account principal.
    onMerge: ({ fromPrincipalId, toPrincipalId }) => moveOwner(fromPrincipalId, toPrincipalId),
  });
  return cached;
}
