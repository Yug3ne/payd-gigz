import type { WalletCreateRequest } from "~~/app/types/api";

export default defineEventHandler(async (event) => {
  const body = await readBody<WalletCreateRequest>(event);
  try {
    const client = usePaydClient();
    const { data } = await client.post("/wallets", body);
    setResponseStatus(event, 201);
    return data;
  } catch (error) {
    handlePaydError(error);
  }
});
