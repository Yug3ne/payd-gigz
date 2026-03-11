export default defineEventHandler(async (event) => {
  const id = getRouterParam(event, "id");
  try {
    const client = usePaydClient();
    const { data } = await client.get(`/wallets/${id}/balance`);
    return data;
  } catch (error) {
    handlePaydError(error);
  }
});
