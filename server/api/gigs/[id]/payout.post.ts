import { useDb, schema } from "~~/server/database";
import { eq, and } from "drizzle-orm";
import { requireAuth } from "~~/server/utils/auth";

interface PayoutBody {
  mode: "all" | "milestones";
  milestone_ids?: string[];
  phone_number?: string;
  narration?: string;
  wallet_id?: string;
}

export default defineEventHandler(async (event) => {
  const auth = await requireAuth(event);
  const db = useDb();
  const payd = usePaydClient();
  const gigId = getRouterParam(event, "id")!;
  const body = await readBody<PayoutBody>(event);

  const [gig] = await db
    .select()
    .from(schema.gigs)
    .where(and(eq(schema.gigs.id, gigId), eq(schema.gigs.tenantId, auth.tenant.id)));

  if (!gig) {
    throw createError({ statusCode: 404, statusMessage: "Gig not found" });
  }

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

  const walletId = body.wallet_id || client?.walletId;
  if (!walletId) {
    throw createError({
      statusCode: 400,
      statusMessage: "No wallet found for this gig's client",
    });
  }

  const phoneNumber = body.phone_number || talent?.phone;
  if (!phoneNumber) {
    throw createError({
      statusCode: 400,
      statusMessage: "No phone number for the talent",
    });
  }

  const allMilestones = await db
    .select()
    .from(schema.milestones)
    .where(and(eq(schema.milestones.gigId, gigId), eq(schema.milestones.tenantId, auth.tenant.id)))
    .orderBy(schema.milestones.order);

  const payableStatuses = ["funded", "escrowed", "released"];

  let targetMilestones =
    body.mode === "milestones" && body.milestone_ids?.length
      ? allMilestones.filter(
          (m) =>
            body.milestone_ids!.includes(m.id) &&
            payableStatuses.includes(m.status),
        )
      : allMilestones.filter((m) => payableStatuses.includes(m.status));

  if (targetMilestones.length === 0 && allMilestones.length > 0) {
    throw createError({
      statusCode: 400,
      statusMessage: "No payable milestones found",
    });
  }

  const totalAmount =
    targetMilestones.length > 0
      ? targetMilestones.reduce((sum, m) => sum + m.amount, 0)
      : gig.budget;

  if (totalAmount <= 0) {
    throw createError({
      statusCode: 400,
      statusMessage: "Payout amount must be greater than zero",
    });
  }

  const narration =
    body.narration || `Payment for ${gig.title} — ${talent?.name || "talent"}`;

  const releasedEscrows: { milestoneId: string; escrowId: string }[] = [];
  const escrowedMilestones = targetMilestones.filter(
    (m) => m.status === "escrowed" && m.escrowId,
  );

  for (const m of escrowedMilestones) {
    try {
      await payd.post(`/escrows/${m.escrowId}/release`);
      releasedEscrows.push({ milestoneId: m.id, escrowId: m.escrowId! });

      await db
        .update(schema.milestones)
        .set({ status: "released" })
        .where(and(eq(schema.milestones.id, m.id), eq(schema.milestones.tenantId, auth.tenant.id)));

      await db.insert(schema.gigTransactions).values({
        tenantId: auth.tenant.id,
        gigId,
        milestoneId: m.id,
        type: "escrow_release",
        paydEscrowId: m.escrowId,
        amount: m.amount,
        currency: gig.currency,
        status: "completed",
      });
    } catch (err: any) {
      throw createError({
        statusCode: 502,
        statusMessage: `Failed to release escrow for milestone "${m.name}": ${err?.response?.data?.detail || err.message}`,
      });
    }
  }

  let payoutResult: any;
  try {
    const { data } = await payd.post("/payouts/mpesa", {
      wallet_id: walletId,
      phone_number: phoneNumber,
      amount: totalAmount,
      narration,
    });
    payoutResult = data;
  } catch (err: any) {
    throw createError({
      statusCode: 502,
      statusMessage: `Payout failed: ${err?.response?.data?.detail || err.message}`,
    });
  }

  const txRecord = await db
    .insert(schema.gigTransactions)
    .values({
      tenantId: auth.tenant.id,
      gigId,
      type: "payout",
      paydTxId: payoutResult.transaction_id ?? null,
      amount: totalAmount,
      currency: gig.currency,
      status: payoutResult.status ?? "pending",
      metadata: {
        milestone_ids: targetMilestones.map((m) => m.id),
        phone_number: phoneNumber,
        released_escrows: releasedEscrows,
      },
    })
    .returning();

  const newStatus =
    payoutResult.status === "requires_approval" ? "released" : "paid";

  for (const m of targetMilestones) {
    await db
      .update(schema.milestones)
      .set({ status: newStatus, transactionId: payoutResult.transaction_id })
        .where(and(eq(schema.milestones.id, m.id), eq(schema.milestones.tenantId, auth.tenant.id)));
  }

  if (newStatus === "paid") {
    const unpaidCount = allMilestones.filter(
      (m) =>
        !targetMilestones.find((t) => t.id === m.id) && m.status !== "paid",
    ).length;

    if (unpaidCount === 0) {
      await db
        .update(schema.gigs)
        .set({
          status: "completed",
          releasedAmount: gig.releasedAmount + totalAmount,
        })
        .where(and(eq(schema.gigs.id, gigId), eq(schema.gigs.tenantId, auth.tenant.id)));
    } else {
      await db
        .update(schema.gigs)
        .set({ releasedAmount: gig.releasedAmount + totalAmount })
        .where(and(eq(schema.gigs.id, gigId), eq(schema.gigs.tenantId, auth.tenant.id)));
    }
  }

  return {
    ...payoutResult,
    milestones_paid: targetMilestones.length,
    escrows_released: releasedEscrows.length,
    total_amount: totalAmount,
    gig_transaction_id: txRecord[0]?.id ?? null,
  };
});
