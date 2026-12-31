import { DEMO_AUTH_COOKIE } from "../utils/auth";

export default defineEventHandler((event) => {
  deleteCookie(event, DEMO_AUTH_COOKIE, { path: "/" });
  return { account: null };
});
