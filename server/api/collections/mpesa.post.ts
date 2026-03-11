import type { MpesaCollectionRequest } from "~~/app/types/api";

export default defineEventHandler(async (event) => {
  const body = await readBody<MpesaCollectionRequest>(event);
  try {
    const client = usePaydClient();
    const { data } = await client.post("/collections/mpesa", body);
    setResponseStatus(event, 201);
    return data;
  } catch (error) {
    handlePaydError(error);
  }
});
