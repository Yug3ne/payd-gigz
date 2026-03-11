import crypto from "node:crypto";
import { and, eq, gt } from "drizzle-orm";
import { ensureDatabaseSchema } from "~~/server/database/bootstrap";
import { schema, useDb } from "~~/server/database";

const SESSION_COOKIE = "pg_session";
const SESSION_TTL_DAYS = 14;

function hashToken(token: string) {
  return crypto.createHash("sha256").update(token).digest("hex");
}

export async function hashPassword(password: string): Promise<string> {
  return new Promise((resolve, reject) => {
    crypto.scrypt(password, "payd-gigz-auth", 64, (err, derivedKey) => {
      if (err) reject(err);
      else resolve(derivedKey.toString("hex"));
    });
  });
}

export async function verifyPassword(password: string, storedHash: string) {
  const hashed = await hashPassword(password);
  return crypto.timingSafeEqual(Buffer.from(hashed), Buffer.from(storedHash));
}

function slugify(value: string) {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 40);
}

export async function createTenantWithOwner(input: {
  tenantName: string;
  ownerName: string;
  email: string;
  password: string;
}) {
  await ensureDatabaseSchema();
  const db = useDb();

  const baseSlug = slugify(input.tenantName) || "workspace";
  const slug = `${baseSlug}-${crypto.randomBytes(3).toString("hex")}`;
  const passwordHash = await hashPassword(input.password);

  const [tenant] = await db
    .insert(schema.tenants)
    .values({
      name: input.tenantName,
      slug,
    })
    .returning();

  const [user] = await db
    .insert(schema.authUsers)
    .values({
      tenantId: tenant.id,
      email: input.email,
      name: input.ownerName,
      passwordHash,
    })
    .returning();

  return { tenant, user };
}

export async function createSession(event: any, userId: string) {
  await ensureDatabaseSchema();
  const db = useDb();
  const token = crypto.randomBytes(32).toString("hex");
  const expiresAt = new Date(Date.now() + SESSION_TTL_DAYS * 24 * 60 * 60 * 1000).toISOString();

  await db.insert(schema.authSessions).values({
    userId,
    tokenHash: hashToken(token),
    expiresAt,
  });

  setCookie(event, SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    expires: new Date(expiresAt),
  });
}

export async function revokeSession(event: any) {
  await ensureDatabaseSchema();
  const db = useDb();
  const token = getCookie(event, SESSION_COOKIE);
  if (token) {
    await db
      .delete(schema.authSessions)
      .where(eq(schema.authSessions.tokenHash, hashToken(token)));
  }
  deleteCookie(event, SESSION_COOKIE, { path: "/" });
}

export async function requireAuth(event: any) {
  await ensureDatabaseSchema();
  const db = useDb();
  const token = getCookie(event, SESSION_COOKIE);
  if (!token) {
    throw createError({ statusCode: 401, statusMessage: "Unauthorized" });
  }

  const [session] = await db
    .select()
    .from(schema.authSessions)
    .where(
      and(
        eq(schema.authSessions.tokenHash, hashToken(token)),
        gt(schema.authSessions.expiresAt, new Date().toISOString()),
      ),
    );

  if (!session) {
    throw createError({ statusCode: 401, statusMessage: "Unauthorized" });
  }

  const [user] = await db
    .select()
    .from(schema.authUsers)
    .where(eq(schema.authUsers.id, session.userId));

  if (!user) {
    throw createError({ statusCode: 401, statusMessage: "Unauthorized" });
  }

  const [tenant] = await db
    .select()
    .from(schema.tenants)
    .where(eq(schema.tenants.id, user.tenantId));

  if (!tenant) {
    throw createError({ statusCode: 401, statusMessage: "Unauthorized" });
  }

  return { user, tenant };
}

export async function getAuth(event: any) {
  try {
    return await requireAuth(event);
  } catch {
    return null;
  }
}
