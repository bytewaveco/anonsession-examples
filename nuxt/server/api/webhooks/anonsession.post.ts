import { eventHeaders, getAnonServer } from "../../utils/anon";
import { moveOwner } from "../../utils/store";

export default defineEventHandler(async (event) => {
  const rawBody = (await readRawBody(event, "utf8")) ?? "";
  const req = new Request(getRequestURL(event).href, {
    method: "POST",
    headers: eventHeaders(event),
    body: rawBody,
  });
  await getAnonServer(event).handleWebhook(req, {
    onMerged: (evt) => moveOwner(evt.mergedFromPrincipalId, evt.principalId),
  });
  setResponseStatus(event, 204);
  return null;
});
