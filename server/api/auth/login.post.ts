import { eq } from "drizzle-orm";
import { ensureDatabaseSchema } from "~~/server/database/bootstrap";
import { schema, useDb } from "~~/server/database";
import { createSession, verifyPassword } from "~~/server/utils/auth";

export default defineEventHandler(async (event) => {
  await ensureDatabaseSchema();
  const db = useDb();
  const body = await readBody<{ email?: string; password?: string }>(event);

  if (!body.email || !body.password) {
    throw createError({ statusCode: 400, statusMessage: "email and password are required" });
  }

  const [user] = await db
    .select()
    .from(schema.authUsers)
    .where(eq(schema.authUsers.email, body.email.toLowerCase()));

  if (!user) {
    throw createError({ statusCode: 401, statusMessage: "Invalid credentials" });
  }

  const isValid = await verifyPassword(body.password, user.passwordHash);
  if (!isValid) {
    throw createError({ statusCode: 401, statusMessage: "Invalid credentials" });
  }

  const [tenant] = await db
    .select()
    .from(schema.tenants)
    .where(eq(schema.tenants.id, user.tenantId));

  await createSession(event, user.id);

  return {
    user: { id: user.id, name: user.name, email: user.email },
    tenant: tenant ? { id: tenant.id, name: tenant.name, slug: tenant.slug } : null,
  };
});
