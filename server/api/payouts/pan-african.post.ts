import type { PanAfricanPayoutRequest } from "~~/app/types/api";

export default defineEventHandler(async (event) => {
  const body = await readBody<PanAfricanPayoutRequest>(event);
  try {
    const client = usePaydClient();
    const { data } = await client.post("/payouts/pan-african", body);
    setResponseStatus(event, 201);
    return data;
  } catch (error) {
    handlePaydError(error);
  }
});
