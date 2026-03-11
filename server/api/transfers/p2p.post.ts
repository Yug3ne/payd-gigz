import type { P2PTransferRequest } from "~~/app/types/api";

export default defineEventHandler(async (event) => {
  const body = await readBody<P2PTransferRequest>(event);
  try {
    const client = usePaydClient();
    const { data } = await client.post("/transfers/p2p", body);
    setResponseStatus(event, 201);
    return data;
  } catch (error) {
    handlePaydError(error);
  }
});
