import { useDb, schema } from "~~/server/database";
import { requireAuth } from "~~/server/utils/auth";

export default defineEventHandler(async (event) => {
  const auth = await requireAuth(event);
  const db = useDb();
  const body = await readBody(event);

  if (!body.name || !body.email || !body.role) {
    throw createError({ statusCode: 400, statusMessage: "name, email, and role are required" });
  }

  const [user] = await db
    .insert(schema.users)
    .values({
      tenantId: auth.tenant.id,
      name: body.name,
      email: body.email,
      phone: body.phone || null,
      role: body.role,
      walletId: body.wallet_id || null,
      externalId: body.external_id || null,
    })
    .returning();

  setResponseStatus(event, 201);
  return user;
});
