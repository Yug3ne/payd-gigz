import { useApi } from "./api";
import type {
  OwedFeesResponse,
  FeeSettlementResponse,
  FeeSettlementListResponse,
  FeeSettlementListParams,
} from "../types/api";

const api = useApi();

export const feeService = {
  getOwed() {
    return api.get<OwedFeesResponse[]>("/fees/owed");
  },

  settle() {
    return api.post<FeeSettlementResponse>("/fees/settle");
  },

  listSettlements(params?: FeeSettlementListParams) {
    return api.get<FeeSettlementListResponse>("/fees/settlements", { params });
  },

  retrySettlement(id: string) {
    return api.post<FeeSettlementResponse>(`/fees/settlements/${id}/retry`);
  },
};
