import { DEMO_AUTH_COOKIE } from "../utils/auth";

export default defineEventHandler(async (event) => {
  const body = await readBody<{ userId?: unknown }>(event).catch(() => null);
  const userId = typeof body?.userId === "string" ? body.userId.trim() : "";
  if (!/^[a-zA-Z0-9_-]{2,64}$/.test(userId)) {
    throw createError({ statusCode: 400, statusMessage: "Enter a handle (2-64 letters, digits, _ or -)" });
  }
  setCookie(event, DEMO_AUTH_COOKIE, userId, {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 86400,
  });
  return { account: { provider: "demo", userId } };
});
