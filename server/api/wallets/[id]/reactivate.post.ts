export default defineEventHandler(async (event) => {
  const id = getRouterParam(event, "id");
  try {
    const client = usePaydClient();
    const { data } = await client.post(`/wallets/${id}/reactivate`);
    return data;
  } catch (error) {
    handlePaydError(error);
  }
});
