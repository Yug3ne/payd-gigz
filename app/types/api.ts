// ============================================
// Shared / Common
// ============================================

export type TransactionType =
  | "collection"
  | "payout"
  | "transfer"
  | "escrow_hold"
  | "escrow_release"
  | "escrow_cancel"
  | "fee_settlement";

export type TransactionStatus =
  | "pending"
  | "processing"
  | "completed"
  | "failed"
  | "requires_approval"
  | "approved"
  | "cancelled"
  | "expired";

export type EscrowStatus = "held" | "released" | "cancelled";

export type ReleaseType = "manual" | "time_based";

export type CommissionType = "percentage" | "flat" | "percentage_plus_flat";

export type CommissionBasis = "net_after_all" | "net_of_settled";

export type PayoutFeeBearer = "wallet_user" | "integrator";

export interface PaginationParams {
  page?: number;
  page_size?: number;
}

export interface PaginatedResponse {
  total: number;
  page: number;
  page_size: number;
}

// ============================================
// Init
// ============================================

export interface InitRequest {
  payd_account_username: string;
  payd_api_username: string;
  payd_api_password: string;
  commission_type?: CommissionType;
  commission_percentage?: number;
  commission_flat?: number;
  commission_basis?: CommissionBasis;
  payout_fee_bearer?: PayoutFeeBearer;
  integrator_payout_fee_percentage?: number;
  integrator_payout_fee_flat?: number;
  payout_approval_required?: boolean;
  payout_auto_approve_below?: number;
  default_escrow_release_hours?: number;
}

export interface AuthMeResponse {
  user: {
    id: string;
    name: string;
    email: string;
  };
  tenant: {
    id: string;
    name: string;
    slug: string;
    payd_account_username: string | null;
  };
}

// ============================================
// Wallets
// ============================================

export interface WalletCreateRequest {
  external_id: string;
  label?: string;
  metadata?: Record<string, unknown>;
}

export interface WalletUpdateRequest {
  label?: string;
  metadata?: Record<string, unknown>;
}

export interface WalletBalance {
  available: number;
  escrowed: number;
  total: number;
  currency: string;
}

export interface WalletResponse {
  id: string;
  external_id: string;
  label: string | null;
  currency: string;
  is_active: boolean;
  balance: WalletBalance | null;
  metadata: Record<string, unknown> | null;
  created_at: string;
  updated_at: string;
}

export interface WalletListResponse extends PaginatedResponse {
  wallets: WalletResponse[];
}

// ============================================
// Collections
// ============================================

export interface MpesaCollectionRequest {
  wallet_id: string;
  phone_number: string;
  amount: number;
  narration: string;
  escrow?: boolean;
  escrow_release_hours?: number;
  metadata?: Record<string, unknown>;
}

export interface PanAfricanCollectionRequest {
  wallet_id: string;
  account_name: "bank" | "phone";
  amount: number;
  phone_number: string;
  account_number: string;
  network_code: string;
  channel_id: string;
  narration: string;
  currency: string;
  transaction_channel: "bank" | "phone";
  redirect_url?: string;
  escrow?: boolean;
  escrow_release_hours?: number;
  metadata?: Record<string, unknown>;
}

export interface CardCollectionRequest {
  wallet_id: string;
  phone_number: string;
  amount: number;
  narration: string;
  escrow?: boolean;
  escrow_release_hours?: number;
  metadata?: Record<string, unknown>;
}

export interface CollectionResponse {
  transaction_id: string;
  payd_transaction_ref: string | null;
  status: string;
  checkout_url: string | null;
  bank_account: Record<string, unknown> | null;
  message: string | null;
}

// ============================================
// Payouts
// ============================================

export interface MpesaPayoutRequest {
  wallet_id: string;
  phone_number: string;
  amount: number;
  narration: string;
  metadata?: Record<string, unknown>;
}

export interface PanAfricanPayoutRequest {
  wallet_id: string;
  network_code: string;
  account_name: "bank" | "phone";
  account_holder_name: string;
  account_number: string;
  amount: number;
  phone_number: string;
  channel_id: string;
  narration: string;
  currency: string;
  transaction_channel: "bank" | "phone";
  provider_name: string;
  provider_code: string;
  metadata?: Record<string, unknown>;
}

export interface MerchantPayoutRequest {
  wallet_id: string;
  amount: number;
  phone_number: string;
  narration: string;
  business_account: string;
  business_number: string;
  metadata?: Record<string, unknown>;
}

export interface PayoutResponse {
  transaction_id: string;
  payd_transaction_ref: string | null;
  status: TransactionStatus;
  message: string | null;
  platform_payout_fee: number | null;
  integrator_payout_fee: number | null;
  total_fees: number | null;
}

// ============================================
// Transfers
// ============================================

export interface P2PTransferRequest {
  wallet_id: string;
  receiver_username: string;
  amount: number;
  narration: string;
  phone_number: string;
  wallet_type?: "local" | "USD";
  currency?: string;
  metadata?: Record<string, unknown>;
}

export interface P2PTransferResponse {
  transaction_id: string;
  payd_transaction_ref: string | null;
  status: TransactionStatus;
  message: string | null;
}

// ============================================
// Escrows
// ============================================

export interface EscrowCreateRequest {
  wallet_id: string;
  amount: number;
  currency?: string;
  release_type?: ReleaseType;
  release_hours?: number;
  metadata?: Record<string, unknown>;
}

export interface EscrowResponse {
  id: string;
  wallet_id: string;
  amount: number;
  currency: string;
  status: EscrowStatus;
  release_type: ReleaseType;
  release_at: string | null;
  released_at: string | null;
  metadata: Record<string, unknown> | null;
  created_at: string;
}

export interface EscrowListResponse extends PaginatedResponse {
  escrows: EscrowResponse[];
}

export interface EscrowListParams extends PaginationParams {
  status?: EscrowStatus;
  wallet_id?: string;
}

// ============================================
// Transactions
// ============================================

export interface TransactionResponse {
  id: string;
  wallet_id: string | null;
  type: TransactionType;
  status: TransactionStatus;
  amount: number;
  currency: string;
  net_amount: number | null;
  fee_amount: number | null;
  commission_amount: number | null;
  payd_fee_amount: number | null;
  integrator_payout_fee_amount: number | null;
  platform_payout_fee_amount: number | null;
  request_amount: number | null;
  request_currency: string | null;
  settled_amount: number | null;
  settled_currency: string | null;
  exchange_rate_used: string | null;
  channel: string | null;
  payd_transaction_ref: string | null;
  payd_third_party_ref: string | null;
  metadata: Record<string, unknown> | null;
  created_at: string;
  updated_at: string;
}

export interface TransactionListResponse extends PaginatedResponse {
  transactions: TransactionResponse[];
}

export interface TransactionListParams extends PaginationParams {
  type?: TransactionType;
  status?: TransactionStatus;
  wallet_id?: string;
}

export interface PayoutListParams extends PaginationParams {
  status?: TransactionStatus;
  wallet_id?: string;
}

// ============================================
// Treasury
// ============================================

export interface CurrencyTreasurySummary {
  total_wallet_balances: number;
  total_escrowed: number;
  total_commissions: number;
  total_platform_fees: number;
  total_tracked: number;
  payd_account_balance: number | null;
  discrepancy: number | null;
}

export interface TreasurySummary {
  currencies: Record<string, CurrencyTreasurySummary>;
}

export interface CommissionSummary {
  commission_balances: Record<string, number>;
  recent_commissions: TransactionResponse[];
}

// ============================================
// Settings
// ============================================

export interface IntegratorSettingsResponse {
  is_initialized: boolean;
  home_currency: string | null;
  commission_type: CommissionType;
  commission_percentage: number | null;
  commission_flat: number | null;
  commission_basis: CommissionBasis;
  platform_fee_percentage: number;
  platform_fee_flat: number;
  payout_fee_bearer: PayoutFeeBearer;
  integrator_payout_fee_percentage: number | null;
  integrator_payout_fee_flat: number | null;
  platform_payout_fee_percentage: number | null;
  platform_payout_fee_flat: number | null;
  payout_approval_required: boolean;
  payout_auto_approve_below: number | null;
  payouts_blocked: boolean;
  payouts_blocked_reason: string | null;
  default_escrow_release_hours: number | null;
  fee_settlement_interval_minutes: number;
}

export interface IntegratorSettingsUpdateRequest {
  commission_type?: CommissionType;
  commission_percentage?: number;
  commission_flat?: number;
  commission_basis?: CommissionBasis;
  payout_fee_bearer?: PayoutFeeBearer;
  integrator_payout_fee_percentage?: number;
  integrator_payout_fee_flat?: number;
  payout_approval_required?: boolean;
  payout_auto_approve_below?: number;
  default_escrow_release_hours?: number;
}

// ============================================
// Webhooks
// ============================================

export interface WebhookConfigResponse {
  webhook_url: string | null;
  webhook_secret: string;
}

export interface WebhookConfigUpdateRequest {
  webhook_url: string;
}

export interface WebhookDeliveryResponse {
  id: string;
  event_type: string;
  payload: Record<string, unknown>;
  url: string;
  status: string;
  attempts: number;
  last_status_code: number | null;
  created_at: string;
}

export interface WebhookDeliveryListResponse extends PaginatedResponse {
  deliveries: WebhookDeliveryResponse[];
}

export interface WebhookDeliveryListParams extends PaginationParams {
  event_type?: string;
  status?: string;
}

// ============================================
// Fees
// ============================================

export interface OwedFeesResponse {
  currency: string;
  amount_owed: number;
  platform_fee_balance: number;
}

export interface FeeSettlementResponse {
  id: string;
  amount: number;
  currency: string;
  status: string;
  credit_amount: number;
  net_amount: number;
  payd_transaction_ref: string | null;
  attempts: number;
  max_attempts: number;
  last_error: string | null;
  created_at: string;
  completed_at: string | null;
}

export interface FeeSettlementListResponse {
  settlements: FeeSettlementResponse[];
  total: number;
}

export interface FeeSettlementListParams extends PaginationParams {
  status?: string;
}

// ============================================
// Networks
// ============================================

export interface NetworkGroupedParams {
  transaction_type: "receipt" | "withdrawal";
  dial_code: string;
}

export interface NetworkInfo {
  network_code: string;
  network_name: string;
  channel_id: string;
  channel_name: string;
  currency: string;
  min_amount: number | null;
  max_amount: number | null;
  fee_percentage: number | null;
  fee_flat: number | null;
}

export interface NetworkGroupedResponse {
  [category: string]: NetworkInfo[];
}
