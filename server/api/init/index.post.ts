import axios from "axios";
import type { InitRequest } from "~~/app/types/api";
import { eq } from "drizzle-orm";
import { schema, useDb } from "~~/server/database";
import { requireAuth } from "~~/server/utils/auth";

export default defineEventHandler(async (event) => {
  const db = useDb();
  const auth = await requireAuth(event);
  const body = await readBody<InitRequest>(event);

  if (!body.payd_account_username || !body.payd_api_username || !body.payd_api_password) {
    throw createError({
      statusCode: 400,
      statusMessage: "payd_account_username, payd_api_username and payd_api_password are required",
    });
  }

  try {
    const config = useRuntimeConfig();
    const client = axios.create({
      baseURL: config.paydConnect.baseUrl,
      timeout: 30_000,
      auth: {
        username: body.payd_api_username,
        password: body.payd_api_password,
      },
    });
    const { data } = await client.post("/init", {
      payd_account_username: body.payd_account_username,
      commission_type: body.commission_type,
      commission_percentage: body.commission_percentage,
      commission_flat: body.commission_flat,
      commission_basis: body.commission_basis,
      payout_fee_bearer: body.payout_fee_bearer,
      integrator_payout_fee_percentage: body.integrator_payout_fee_percentage,
      integrator_payout_fee_flat: body.integrator_payout_fee_flat,
      payout_approval_required: body.payout_approval_required,
      payout_auto_approve_below: body.payout_auto_approve_below,
      default_escrow_release_hours: body.default_escrow_release_hours,
    });

    const paydIntegratorId =
      data?.integrator_id ??
      data?.integrator?.id ??
      data?.integrator?.integrator_id ??
      null;

    await db
      .update(schema.tenants)
      .set({
        paydApiUsername: body.payd_api_username,
        paydApiPassword: body.payd_api_password,
        paydAccountUsername: body.payd_account_username,
        paydIntegratorId: paydIntegratorId ? String(paydIntegratorId) : null,
        isInitialized: true,
      })
      .where(eq(schema.tenants.id, auth.tenant.id));

    return {
      ...data,
      tenant_id: auth.tenant.id,
      owner_user_id: auth.user.id,
    };
  } catch (error) {
    handlePaydError(error);
  }
});
