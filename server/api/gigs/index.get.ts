import { useDb, schema } from "~~/server/database";
import { eq } from "drizzle-orm";
import { requireAuth } from "~~/server/utils/auth";

export default defineEventHandler(async (event) => {
  const auth = await requireAuth(event);
  const db = useDb();

  const gigs = await db
    .select({
      id: schema.gigs.id,
      title: schema.gigs.title,
      description: schema.gigs.description,
      category: schema.gigs.category,
      currency: schema.gigs.currency,
      budget: schema.gigs.budget,
      status: schema.gigs.status,
      fundedAmount: schema.gigs.fundedAmount,
      escrowedAmount: schema.gigs.escrowedAmount,
      releasedAmount: schema.gigs.releasedAmount,
      payoutRail: schema.gigs.payoutRail,
      dueAt: schema.gigs.dueAt,
      createdAt: schema.gigs.createdAt,
      clientId: schema.gigs.clientId,
      talentId: schema.gigs.talentId,
    })
    .from(schema.gigs)
    .where(eq(schema.gigs.tenantId, auth.tenant.id))
    .orderBy(schema.gigs.createdAt);

  // Fetch client/talent names
  const userIds = [...new Set(gigs.flatMap((g) => [g.clientId, g.talentId].filter(Boolean)))];
  const users = userIds.length
    ? await db.select().from(schema.users).where(eq(schema.users.tenantId, auth.tenant.id))
    : [];

  const userMap = Object.fromEntries(users.map((u) => [u.id, u]));

  return gigs.map((g) => ({
    ...g,
    client: userMap[g.clientId]?.name ?? "—",
    talent: g.talentId ? (userMap[g.talentId]?.name ?? "—") : "Unassigned",
  }));
});
