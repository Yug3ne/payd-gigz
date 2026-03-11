export default defineEventHandler(async (event) => {
  const id = getRouterParam(event, "id");
  try {
    const client = usePaydClient();
    const { data } = await client.post(`/escrows/${id}/release`);
    return data;
  } catch (error) {
    handlePaydError(error);
  }
});
