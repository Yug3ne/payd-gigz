import type { MerchantPayoutRequest } from "~~/app/types/api";

export default defineEventHandler(async (event) => {
  const body = await readBody<MerchantPayoutRequest>(event);
  try {
    const client = usePaydClient();
    const { data } = await client.post("/payouts/merchant", body);
    setResponseStatus(event, 201);
    return data;
  } catch (error) {
    handlePaydError(error);
  }
});
