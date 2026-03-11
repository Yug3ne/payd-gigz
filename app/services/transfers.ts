import { useApi } from "./api";
import type { P2PTransferRequest, P2PTransferResponse } from "../types/api";

const api = useApi();

export const transferService = {
  p2p(payload: P2PTransferRequest) {
    return api.post<P2PTransferResponse>("/transfers/p2p", payload);
  },
};
