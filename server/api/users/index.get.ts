import { useDb, schema } from "~~/server/database";
import { and, eq } from "drizzle-orm";
import { requireAuth } from "~~/server/utils/auth";

export default defineEventHandler(async (event) => {
  const auth = await requireAuth(event);
  const db = useDb();
  const query = getQuery(event);

  const conditions = [];
  conditions.push(eq(schema.users.tenantId, auth.tenant.id));
  if (query.role) {
    conditions.push(eq(schema.users.role, String(query.role)));
  }

  const users = await db
    .select()
    .from(schema.users)
    .where(conditions.length > 1 ? and(...conditions) : conditions[0]);

  return users;
});
