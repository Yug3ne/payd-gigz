import { useDb, schema } from "~~/server/database";
import { and, eq } from "drizzle-orm";
import { requireAuth } from "~~/server/utils/auth";

export default defineEventHandler(async (event) => {
  const auth = await requireAuth(event);
  const db = useDb();
  const gigId = getRouterParam(event, "id")!;
  const milestoneId = getRouterParam(event, "milestoneId")!;

  const [milestone] = await db
    .select()
    .from(schema.milestones)
    .where(
      and(
        eq(schema.milestones.id, milestoneId),
        eq(schema.milestones.gigId, gigId),
        eq(schema.milestones.tenantId, auth.tenant.id),
      ),
    );

  if (!milestone) {
    throw createError({ statusCode: 404, statusMessage: "Milestone not found" });
  }

  if (!["pending"].includes(milestone.status)) {
    throw createError({
      statusCode: 400,
      statusMessage: "Only pending milestones can be deleted",
    });
  }

  await db
    .delete(schema.milestones)
    .where(
      and(
        eq(schema.milestones.id, milestoneId),
        eq(schema.milestones.gigId, gigId),
        eq(schema.milestones.tenantId, auth.tenant.id),
      ),
    );

  return { deleted: true };
});
