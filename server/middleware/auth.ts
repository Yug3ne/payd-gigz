import { getAuth } from "~~/server/utils/auth";

const OPEN_API_PATHS = new Set([
  "/api/auth/login",
  "/api/auth/register",
]);

export default defineEventHandler(async (event) => {
  if (!event.path.startsWith("/api")) return;

  if (OPEN_API_PATHS.has(event.path)) return;

  const auth = await getAuth(event);
  if (!auth) {
    throw createError({ statusCode: 401, statusMessage: "Unauthorized" });
  }

  (event.context as any).auth = auth;
});
