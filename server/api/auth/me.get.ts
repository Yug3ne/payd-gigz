import { getAuth } from "~~/server/utils/auth";

export default defineEventHandler(async (event) => {
  const auth = await getAuth(event);
  if (!auth) {
    throw createError({ statusCode: 401, statusMessage: "Unauthorized" });
  }

  return {
    user: {
      id: auth.user.id,
      name: auth.user.name,
      email: auth.user.email,
    },
    tenant: {
      id: auth.tenant.id,
      name: auth.tenant.name,
      slug: auth.tenant.slug,
      payd_account_username: auth.tenant.paydAccountUsername,
    },
  };
});
