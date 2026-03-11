import { useApi } from "./api";
import type {
  TransactionResponse,
  TransactionListResponse,
  TransactionListParams,
  TreasurySummary,
  CommissionSummary,
} from "../types/api";

const api = useApi();

export const transactionService = {
  list(params?: TransactionListParams) {
    return api.get<TransactionListResponse>("/transactions", { params });
  },

  get(id: string) {
    return api.get<TransactionResponse>(`/transactions/${id}`);
  },

  treasurySummary() {
    return api.get<TreasurySummary>("/transactions/treasury/summary");
  },

  commissions() {
    return api.get<CommissionSummary>("/transactions/treasury/commissions");
  },
};
