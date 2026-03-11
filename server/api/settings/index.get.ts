import { requireAuth } from "~~/server/utils/auth";

export default defineEventHandler(async (event) => {
  const auth = await requireAuth(event);
  if (!auth.tenant.isInitialized) {
    return {
      is_initialized: false,
      home_currency: null,
      commission_type: "percentage",
      commission_percentage: 0.05,
      commission_flat: 0,
      commission_basis: "net_after_all",
      platform_fee_percentage: 0,
      platform_fee_flat: 0,
      payout_fee_bearer: "wallet_user",
      integrator_payout_fee_percentage: 0,
      integrator_payout_fee_flat: 0,
      platform_payout_fee_percentage: 0,
      platform_payout_fee_flat: 0,
      payout_approval_required: false,
      payout_auto_approve_below: 100000,
      payouts_blocked: false,
      payouts_blocked_reason: null,
      default_escrow_release_hours: 48,
      fee_settlement_interval_minutes: 60,
    };
  }

  try {
    const client = usePaydClient();
    const { data } = await client.get("/settings");
    return {
      ...data,
      is_initialized: true,
    };
  } catch (error) {
    // If remote settings fail, preserve local initialization state in UI.
    return {
      is_initialized: true,
      home_currency: null,
      commission_type: "percentage",
      commission_percentage: 0.05,
      commission_flat: 0,
      commission_basis: "net_after_all",
      platform_fee_percentage: 0,
      platform_fee_flat: 0,
      payout_fee_bearer: "wallet_user",
      integrator_payout_fee_percentage: 0,
      integrator_payout_fee_flat: 0,
      platform_payout_fee_percentage: 0,
      platform_payout_fee_flat: 0,
      payout_approval_required: false,
      payout_auto_approve_below: 100000,
      payouts_blocked: false,
      payouts_blocked_reason: null,
      default_escrow_release_hours: 48,
      fee_settlement_interval_minutes: 60,
    };
  }
});
