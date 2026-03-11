export default defineEventHandler(async () => {
  try {
    const client = usePaydClient();
    const { data } = await client.get("/transactions/treasury/summary");
    return data;
  } catch (error) {
    handlePaydError(error);
  }
});
