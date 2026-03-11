import { useApi } from "./api";
import type {
  EscrowCreateRequest,
  EscrowResponse,
  EscrowListResponse,
  EscrowListParams,
} from "../types/api";

const api = useApi();

export const escrowService = {
  create(payload: EscrowCreateRequest) {
    return api.post<EscrowResponse>("/escrows", payload);
  },

  list(params?: EscrowListParams) {
    return api.get<EscrowListResponse>("/escrows", { params });
  },

  get(id: string) {
    return api.get<EscrowResponse>(`/escrows/${id}`);
  },

  release(id: string) {
    return api.post<EscrowResponse>(`/escrows/${id}/release`);
  },

  cancel(id: string) {
    return api.post<EscrowResponse>(`/escrows/${id}/cancel`);
  },
};
