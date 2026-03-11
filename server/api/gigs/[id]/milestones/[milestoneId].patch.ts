import { useDb, schema } from "~~/server/database";
import { and, eq } from "drizzle-orm";
import { requireAuth } from "~~/server/utils/auth";

export default defineEventHandler(async (event) => {
  const auth = await requireAuth(event);
  const db = useDb();
  const gigId = getRouterParam(event, "id")!;
  const milestoneId = getRouterParam(event, "milestoneId")!;
  const body = await readBody(event);

  const updates: Record<string, any> = {};
  if (body.name !== undefined) updates.name = body.name;
  if (body.description !== undefined) updates.description = body.description;
  if (body.amount !== undefined) updates.amount = body.amount;
  if (body.due_at !== undefined) updates.dueAt = body.due_at;
  if (body.status !== undefined) updates.status = body.status;
  if (body.order !== undefined) updates.order = body.order;

  if (Object.keys(updates).length === 0) {
    throw createError({ statusCode: 400, statusMessage: "No fields to update" });
  }

  const [milestone] = await db
    .update(schema.milestones)
    .set(updates)
    .where(
      and(
        eq(schema.milestones.id, milestoneId),
        eq(schema.milestones.gigId, gigId),
        eq(schema.milestones.tenantId, auth.tenant.id),
      ),
    )
    .returning();

  if (!milestone) {
    throw createError({ statusCode: 404, statusMessage: "Milestone not found" });
  }

  return milestone;
});
