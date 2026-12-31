import type { H3Event } from "h3";
import { createAnonSession, type AnonSessionServer } from "anonsession/server";
import { moveOwner } from "./store";

let cached: AnonSessionServer | null = null;

export function getAnonServer(event?: H3Event): AnonSessionServer {
  if (cached) return cached;
  const config = useRuntimeConfig(event);
  if (!config.anonsessionProjectId || !config.anonsessionSecretKey) {
    throw createError({
      statusCode: 503,
      statusMessage: "Set NUXT_ANONSESSION_PROJECT_ID and NUXT_ANONSESSION_SECRET_KEY in .env",
    });
  }
  cached = createAnonSession({
    baseUrl: config.anonsessionUrl || "https://api.anonsession.com",
    projectId: config.anonsessionProjectId,
    secretKey: config.anonsessionSecretKey,
    webhookSecret: config.anonsessionWebhookSecret || undefined,
    onPromote: ({ userId, principalId }) => moveOwner(userId, principalId),
    onMerge: ({ fromPrincipalId, toPrincipalId }) => moveOwner(fromPrincipalId, toPrincipalId),
  });
  return cached;
}

export function eventHeaders(event: H3Event): Headers {
  const headers = new Headers();
  const raw = getRequestHeaders(event);
  for (const [key, value] of Object.entries(raw)) {
    if (typeof value === "string") headers.set(key, value);
  }
  return headers;
}

export function eventRequest(event: H3Event): Request {
  return new Request(getRequestURL(event).href, {
    method: "GET",
    headers: eventHeaders(event),
  });
}
