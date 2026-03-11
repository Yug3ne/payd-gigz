export default defineEventHandler(async () => {
  try {
    const client = usePaydClient();
    const { data } = await client.post("/webhooks/config/rotate-secret");
    return data;
  } catch (error) {
    handlePaydError(error);
  }
});
