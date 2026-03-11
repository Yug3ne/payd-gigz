import { useDb, schema } from "~~/server/database";
import { and, eq } from "drizzle-orm";
import { requireAuth } from "~~/server/utils/auth";

export default defineEventHandler(async (event) => {
  const auth = await requireAuth(event);
  const db = useDb();
  const id = getRouterParam(event, "id")!;

  const [gig] = await db
    .select()
    .from(schema.gigs)
    .where(and(eq(schema.gigs.id, id), eq(schema.gigs.tenantId, auth.tenant.id)));

  if (!gig) {
    throw createError({ statusCode: 404, statusMessage: "Gig not found" });
  }

  // Get client & talent
  const [client] = await db
    .select()
    .from(schema.users)
    .where(and(eq(schema.users.id, gig.clientId), eq(schema.users.tenantId, auth.tenant.id)));

  const talent = gig.talentId
    ? (
        await db
          .select()
          .from(schema.users)
          .where(and(eq(schema.users.id, gig.talentId), eq(schema.users.tenantId, auth.tenant.id)))
      )[0]
    : null;

  // Get milestones
  const milestoneList = await db
    .select()
    .from(schema.milestones)
    .where(and(eq(schema.milestones.gigId, id), eq(schema.milestones.tenantId, auth.tenant.id)))
    .orderBy(schema.milestones.order);

  // Get gig transactions
  const txList = await db
    .select()
    .from(schema.gigTransactions)
    .where(and(eq(schema.gigTransactions.gigId, id), eq(schema.gigTransactions.tenantId, auth.tenant.id)))
    .orderBy(schema.gigTransactions.createdAt);

  return {
    ...gig,
    client: client?.name ?? "—",
    clientPhone: client?.phone ?? null,
    clientWalletId: client?.walletId ?? null,
    talent: talent?.name ?? "Unassigned",
    talentPhone: talent?.phone ?? null,
    talentWalletId: talent?.walletId ?? null,
    milestones: milestoneList,
    transactions: txList,
  };
});
