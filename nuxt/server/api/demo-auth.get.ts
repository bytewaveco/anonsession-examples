import { getSignedInAccount } from "../utils/auth";

export default defineEventHandler((event) => ({
  account: getSignedInAccount(event),
}));
