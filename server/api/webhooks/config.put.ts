import type { WebhookConfigUpdateRequest } from "~~/app/types/api";

export default defineEventHandler(async (event) => {
  const body = await readBody<WebhookConfigUpdateRequest>(event);
  try {
    const client = usePaydClient();
    const { data } = await client.put("/webhooks/config", body);
    return data;
  } catch (error) {
    handlePaydError(error);
  }
});
