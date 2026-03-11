export default defineEventHandler(async (event) => {
  const query = getQuery(event);
  try {
    const client = usePaydClient();
    const { data } = await client.get("/transactions", { params: query });
    return data;
  } catch (error) {
    handlePaydError(error);
  }
});
