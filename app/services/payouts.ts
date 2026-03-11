import { useApi } from "./api";
import type {
  MpesaPayoutRequest,
  PanAfricanPayoutRequest,
  MerchantPayoutRequest,
  PayoutResponse,
  TransactionListResponse,
  PayoutListParams,
} from "../types/api";

const api = useApi();

export const payoutService = {
  mpesa(payload: MpesaPayoutRequest) {
    return api.post<PayoutResponse>("/payouts/mpesa", payload);
  },

  panAfrican(payload: PanAfricanPayoutRequest) {
    return api.post<PayoutResponse>("/payouts/pan-african", payload);
  },

  merchant(payload: MerchantPayoutRequest) {
    return api.post<PayoutResponse>("/payouts/merchant", payload);
  },

  list(params?: PayoutListParams) {
    return api.get<TransactionListResponse>("/payouts", { params });
  },

  approve(id: string) {
    return api.post<PayoutResponse>(`/payouts/${id}/approve`);
  },

  reject(id: string) {
    return api.post<PayoutResponse>(`/payouts/${id}/reject`);
  },
};
