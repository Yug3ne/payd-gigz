import { useApi } from "./api";
import type {
  WalletCreateRequest,
  WalletUpdateRequest,
  WalletResponse,
  WalletListResponse,
  WalletBalance,
  PaginationParams,
} from "../types/api";

const api = useApi();

export const walletService = {
  create(payload: WalletCreateRequest) {
    return api.post<WalletResponse>("/wallets", payload);
  },

  list(params?: PaginationParams) {
    return api.get<WalletListResponse>("/wallets", { params });
  },

  get(id: string) {
    return api.get<WalletResponse>(`/wallets/${id}`);
  },

  update(id: string, payload: WalletUpdateRequest) {
    return api.patch<WalletResponse>(`/wallets/${id}`, payload);
  },

  deactivate(id: string) {
    return api.delete<WalletResponse>(`/wallets/${id}`);
  },

  reactivate(id: string) {
    return api.post<WalletResponse>(`/wallets/${id}/reactivate`);
  },

  getBalance(id: string) {
    return api.get<WalletBalance>(`/wallets/${id}/balance`);
  },
};
