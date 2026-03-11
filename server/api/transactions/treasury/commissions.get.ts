export default defineEventHandler(async () => {
  try {
    const client = usePaydClient();
    const { data } = await client.get("/transactions/treasury/commissions");
    return data;
  } catch (error) {
    handlePaydError(error);
  }
});
