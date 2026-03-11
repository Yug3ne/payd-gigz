export default defineEventHandler(async (event) => {
  const id = getRouterParam(event, "id");
  try {
    const client = usePaydClient();
    const { data } = await client.post(`/fees/settlements/${id}/retry`);
    return data;
  } catch (error) {
    handlePaydError(error);
  }
});
