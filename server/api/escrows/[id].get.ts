export default defineEventHandler(async (event) => {
  const id = getRouterParam(event, "id");
  try {
    const client = usePaydClient();
    const { data } = await client.get(`/escrows/${id}`);
    return data;
  } catch (error) {
    handlePaydError(error);
  }
});
