export default defineEventHandler(async (event) => {
  try {
    const client = usePaydClient();
    const { data } = await client.post("/fees/settle");
    setResponseStatus(event, 201);
    return data;
  } catch (error) {
    handlePaydError(error);
  }
});
