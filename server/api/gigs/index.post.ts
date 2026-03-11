import { useDb, schema } from "~~/server/database";
import { and, eq } from "drizzle-orm";
import { requireAuth } from "~~/server/utils/auth";

export default defineEventHandler(async (event) => {
  const auth = await requireAuth(event);
  const db = useDb();
  const body = await readBody(event);

  if (!body.title || !body.client_id || !body.budget) {
    throw createError({ statusCode: 400, statusMessage: "title, client_id, and budget are required" });
  }

  const [client] = await db
    .select({ id: schema.users.id })
    .from(schema.users)
    .where(and(eq(schema.users.id, body.client_id), eq(schema.users.tenantId, auth.tenant.id)));

  if (!client) {
    throw createError({ statusCode: 400, statusMessage: "client_id is invalid for your tenant" });
  }

  if (body.talent_id) {
    const [talent] = await db
      .select({ id: schema.users.id })
      .from(schema.users)
      .where(and(eq(schema.users.id, body.talent_id), eq(schema.users.tenantId, auth.tenant.id)));
    if (!talent) {
      throw createError({ statusCode: 400, statusMessage: "talent_id is invalid for your tenant" });
    }
  }

  const [gig] = await db
    .insert(schema.gigs)
    .values({
      tenantId: auth.tenant.id,
      title: body.title,
      description: body.description || null,
      clientId: body.client_id,
      talentId: body.talent_id || null,
      category: body.category || null,
      currency: body.currency || "KES",
      budget: body.budget,
      payoutRail: body.payout_rail || "mpesa",
      dueAt: body.due_at || null,
    })
    .returning();

  // Create milestones if provided
  if (body.milestones?.length) {
    await db.insert(schema.milestones).values(
      body.milestones.map((m: any, i: number) => ({
        tenantId: auth.tenant.id,
        gigId: gig.id,
        name: m.name,
        description: m.description || null,
        amount: m.amount,
        order: i,
        dueAt: m.due_at || null,
      })),
    );
  }

  setResponseStatus(event, 201);
  return gig;
});
