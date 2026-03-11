import type { EscrowCreateRequest } from "~~/app/types/api";

export default defineEventHandler(async (event) => {
  const body = await readBody<EscrowCreateRequest>(event);
  try {
    const client = usePaydClient();
    const { data } = await client.post("/escrows", body);
    setResponseStatus(event, 201);
    return data;
  } catch (error) {
    handlePaydError(error);
  }
});
