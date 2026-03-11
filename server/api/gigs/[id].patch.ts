import { useDb, schema } from "~~/server/database";
import { and, eq } from "drizzle-orm";
import { requireAuth } from "~~/server/utils/auth";

export default defineEventHandler(async (event) => {
  const auth = await requireAuth(event);
  const db = useDb();
  const id = getRouterParam(event, "id")!;
  const body = await readBody(event);

  const updates: Record<string, any> = {};
  if (body.title !== undefined) updates.title = body.title;
  if (body.description !== undefined) updates.description = body.description;
  if (body.talent_id !== undefined) updates.talentId = body.talent_id;
  if (body.category !== undefined) updates.category = body.category;
  if (body.status !== undefined) updates.status = body.status;
  if (body.budget !== undefined) updates.budget = body.budget;
  if (body.currency !== undefined) updates.currency = body.currency;
  if (body.payout_rail !== undefined) updates.payoutRail = body.payout_rail;
  if (body.due_at !== undefined) updates.dueAt = body.due_at;

  if (Object.keys(updates).length === 0) {
    throw createError({ statusCode: 400, statusMessage: "No fields to update" });
  }

  const [gig] = await db
    .update(schema.gigs)
    .set(updates)
    .where(and(eq(schema.gigs.id, id), eq(schema.gigs.tenantId, auth.tenant.id)))
    .returning();

  if (!gig) {
    throw createError({ statusCode: 404, statusMessage: "Gig not found" });
  }

  return gig;
});
