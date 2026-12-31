import { eventRequest, getAnonServer } from "../utils/anon";
import { getSignedInAccount } from "../utils/auth";
import { listDrafts } from "../utils/store";

export default defineEventHandler(async (event) => {
  const account = getSignedInAccount(event);
  const actor = await getAnonServer(event).resolve(eventRequest(event), account);
  if (!actor) throw createError({ statusCode: 401, statusMessage: "Unauthorized" });
  return {
    actor: {
      kind: actor.kind,
      principalId: actor.principalId,
      principalLinked: actor.kind === "authenticated" ? actor.principalLinked : true,
    },
    drafts: listDrafts(actor.principalId),
  };
});
