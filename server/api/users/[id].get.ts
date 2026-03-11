import { useDb, schema } from "~~/server/database";
import { and, eq } from "drizzle-orm";
import { requireAuth } from "~~/server/utils/auth";

export default defineEventHandler(async (event) => {
  const auth = await requireAuth(event);
  const db = useDb();
  const id = getRouterParam(event, "id")!;

  const [user] = await db
    .select()
    .from(schema.users)
    .where(and(eq(schema.users.id, id), eq(schema.users.tenantId, auth.tenant.id)));

  if (!user) {
    throw createError({ statusCode: 404, statusMessage: "User not found" });
  }

  return user;
});
