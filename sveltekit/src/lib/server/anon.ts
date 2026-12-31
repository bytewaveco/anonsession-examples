import {
  ANONSESSION_PROJECT_ID,
  ANONSESSION_SECRET_KEY,
  ANONSESSION_WEBHOOK_SECRET,
} from "$app/env/private";
import { PUBLIC_ANONSESSION_URL } from "$app/env/public";
import { createAnonSession } from "anonsession/server";
import { moveOwner } from "./store.ts";

export const anon = createAnonSession({
  baseUrl: PUBLIC_ANONSESSION_URL,
  projectId: ANONSESSION_PROJECT_ID,
  secretKey: ANONSESSION_SECRET_KEY,
  webhookSecret: ANONSESSION_WEBHOOK_SECRET || undefined,
  // First claim: move rows saved under the provider's user ID.
  onPromote: ({ userId, principalId }) => moveOwner(userId, principalId),
  // Returning account: move the guest's rows to the existing account.
  onMerge: ({ fromPrincipalId, toPrincipalId }) => moveOwner(fromPrincipalId, toPrincipalId),
});
