import { eventRequest, getAnonServer } from "../utils/anon";
import { getSignedInAccount } from "../utils/auth";
import { createDraft } from "../utils/store";

export default defineEventHandler(async (event) => {
  const account = getSignedInAccount(event);
  const actor = await getAnonServer(event).resolve(eventRequest(event), account);
  if (!actor) throw createError({ statusCode: 401, statusMessage: "Unauthorized" });
  const body = await readBody<{ title?: unknown }>(event).catch(() => null);
  if (!body || typeof body.title !== "string" || !body.title.trim()) {
    throw createError({ statusCode: 400, statusMessage: "Draft title is required" });
  }
  setResponseStatus(event, 201);
  return { draft: createDraft(actor.principalId, body.title) };
});
