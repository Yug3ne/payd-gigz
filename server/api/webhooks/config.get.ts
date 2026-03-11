export default defineEventHandler(async () => {
  try {
    const client = usePaydClient();
    const { data } = await client.get("/webhooks/config");
    return data;
  } catch (error) {
    handlePaydError(error);
  }
});
