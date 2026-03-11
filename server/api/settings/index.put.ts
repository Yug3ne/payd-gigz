import type { IntegratorSettingsUpdateRequest } from "~~/app/types/api";
import { requireAuth } from "~~/server/utils/auth";

export default defineEventHandler(async (event) => {
  const auth = await requireAuth(event);
  if (!auth.tenant.isInitialized) {
    throw createError({
      statusCode: 400,
      statusMessage: "Initialize your Payd account first",
    });
  }
  const body = await readBody<IntegratorSettingsUpdateRequest>(event);
  try {
    const client = usePaydClient();
    const { data } = await client.put("/settings", body);
    return data;
  } catch (error) {
    handlePaydError(error);
  }
});
