import { useApi } from "./api";
import type { InitRequest, IntegratorSettingsResponse } from "../types/api";

const api = useApi();

export const initService = {
  initialize(payload: InitRequest) {
    return api.post<IntegratorSettingsResponse>("/init", payload);
  },
};
