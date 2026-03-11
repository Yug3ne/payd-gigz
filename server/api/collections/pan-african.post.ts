import type { PanAfricanCollectionRequest } from "~~/app/types/api";

export default defineEventHandler(async (event) => {
  const body = await readBody<PanAfricanCollectionRequest>(event);
  try {
    const client = usePaydClient();
    const { data } = await client.post("/collections/pan-african", body);
    setResponseStatus(event, 201);
    return data;
  } catch (error) {
    handlePaydError(error);
  }
});
