export default defineEventHandler(async () => {
  try {
    const client = usePaydClient();
    const { data } = await client.get("/fees/owed");
    return data;
  } catch (error) {
    handlePaydError(error);
  }
});
