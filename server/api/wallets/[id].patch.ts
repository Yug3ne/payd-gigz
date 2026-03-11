import type { WalletUpdateRequest } from "~~/app/types/api";

export default defineEventHandler(async (event) => {
  const id = getRouterParam(event, "id");
  const body = await readBody<WalletUpdateRequest>(event);
  try {
    const client = usePaydClient();
    const { data } = await client.patch(`/wallets/${id}`, body);
    return data;
  } catch (error) {
    handlePaydError(error);
  }
});
