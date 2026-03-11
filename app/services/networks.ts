import { useApi } from "./api";
import type { NetworkGroupedParams, NetworkGroupedResponse } from "../types/api";

const api = useApi();

export const networkService = {
  getGrouped(params: NetworkGroupedParams) {
    return api.get<NetworkGroupedResponse>("/networks/grouped", { params });
  },
};
