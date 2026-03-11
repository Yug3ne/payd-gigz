import { useDb, schema } from "~~/server/database";
import { and, eq } from "drizzle-orm";
import { requireAuth } from "~~/server/utils/auth";

export default defineEventHandler(async (event) => {
  const auth = await requireAuth(event);
  const db = useDb();
  const gigId = getRouterParam(event, "id")!;
  const body = await readBody(event);

  if (!body.name || !body.amount) {
    throw createError({ statusCode: 400, statusMessage: "name and amount are required" });
  }

  const [gig] = await db
    .select({ id: schema.gigs.id })
    .from(schema.gigs)
    .where(and(eq(schema.gigs.id, gigId), eq(schema.gigs.tenantId, auth.tenant.id)));

  if (!gig) {
    throw createError({ statusCode: 404, statusMessage: "Gig not found" });
  }

  // Get next order
  const existing = await db
    .select()
    .from(schema.milestones)
    .where(and(eq(schema.milestones.gigId, gigId), eq(schema.milestones.tenantId, auth.tenant.id)));

  const [milestone] = await db
    .insert(schema.milestones)
    .values({
      tenantId: auth.tenant.id,
      gigId,
      name: body.name,
      description: body.description || null,
      amount: body.amount,
      order: existing.length,
      dueAt: body.due_at || null,
    })
    .returning();

  setResponseStatus(event, 201);
  return milestone;
});
