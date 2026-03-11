export default defineEventHandler(async (event) => {
  const id = getRouterParam(event, "id");
  try {
    const client = usePaydClient();
    const { data } = await client.post(`/escrows/${id}/cancel`);
    return data;
  } catch (error) {
    handlePaydError(error);
  }
});
