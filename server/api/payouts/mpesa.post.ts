import type { MpesaPayoutRequest } from "~~/app/types/api";

export default defineEventHandler(async (event) => {
  const body = await readBody<MpesaPayoutRequest>(event);
  try {
    const client = usePaydClient();
    const { data } = await client.post("/payouts/mpesa", body);
    setResponseStatus(event, 201);
    return data;
  } catch (error) {
    handlePaydError(error);
  }
});
