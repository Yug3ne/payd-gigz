import { useApi } from "./api";
import type {
  IntegratorSettingsResponse,
  IntegratorSettingsUpdateRequest,
} from "../types/api";

const api = useApi();

export const settingsService = {
  get() {
    return api.get<IntegratorSettingsResponse>("/settings");
  },

  update(payload: IntegratorSettingsUpdateRequest) {
    return api.put<IntegratorSettingsResponse>("/settings", payload);
  },
};
