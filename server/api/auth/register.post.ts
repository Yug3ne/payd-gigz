import { eq } from "drizzle-orm";
import { ensureDatabaseSchema } from "~~/server/database/bootstrap";
import { schema, useDb } from "~~/server/database";
import {
  createSession,
  createTenantWithOwner,
} from "~~/server/utils/auth";

export default defineEventHandler(async (event) => {
  await ensureDatabaseSchema();
  const db = useDb();
  const body = await readBody<{
    name?: string;
    email?: string;
    password?: string;
    tenant_name?: string;
  }>(event);

  if (!body.name || !body.email || !body.password) {
    throw createError({
      statusCode: 400,
      statusMessage: "name, email and password are required",
    });
  }

  if (body.password.length < 8) {
    throw createError({
      statusCode: 400,
      statusMessage: "password must be at least 8 characters",
    });
  }

  const existing = await db
    .select({ id: schema.authUsers.id })
    .from(schema.authUsers)
    .where(eq(schema.authUsers.email, body.email.toLowerCase()));

  if (existing.length) {
    throw createError({ statusCode: 409, statusMessage: "email already in use" });
  }

  const { tenant, user } = await createTenantWithOwner({
    tenantName: body.tenant_name || `${body.name}'s workspace`,
    ownerName: body.name,
    email: body.email.toLowerCase(),
    password: body.password,
  });

  await createSession(event, user.id);

  return {
    user: { id: user.id, name: user.name, email: user.email },
    tenant: { id: tenant.id, name: tenant.name, slug: tenant.slug },
  };
});
