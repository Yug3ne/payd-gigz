import { useApi } from "./api";
import type {
  WebhookConfigResponse,
  WebhookConfigUpdateRequest,
  WebhookDeliveryListResponse,
  WebhookDeliveryListParams,
} from "../types/api";

const api = useApi();

export const webhookService = {
  getConfig() {
    return api.get<WebhookConfigResponse>("/webhooks/config");
  },

  updateConfig(payload: WebhookConfigUpdateRequest) {
    return api.put<WebhookConfigResponse>("/webhooks/config", payload);
  },

  rotateSecret() {
    return api.post<WebhookConfigResponse>("/webhooks/rotate-secret");
  },

  listDeliveries(params?: WebhookDeliveryListParams) {
    return api.get<WebhookDeliveryListResponse>("/webhooks/deliveries", { params });
  },
};
