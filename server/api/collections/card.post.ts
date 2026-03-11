import type { CardCollectionRequest } from "~~/app/types/api";

export default defineEventHandler(async (event) => {
  const body = await readBody<CardCollectionRequest>(event);
  try {
    const client = usePaydClient();
    const { data } = await client.post("/collections/card", body);
    setResponseStatus(event, 201);
    return data;
  } catch (error) {
    handlePaydError(error);
  }
});
