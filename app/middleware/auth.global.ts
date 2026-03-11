const PUBLIC_ROUTES = new Set(["/auth/login", "/auth/register"]);

export default defineNuxtRouteMiddleware(async (to) => {
  if (PUBLIC_ROUTES.has(to.path)) return;
  if (import.meta.server) {
    const headers = useRequestHeaders(["cookie"]);
    if (!headers.cookie?.includes("pg_session=")) {
      return navigateTo("/auth/login");
    }
    return;
  }

  const auth = useAuthState();
  if (!auth.value.loaded) {
    await refreshAuth();
  }

  if (!auth.value.user) {
    return navigateTo("/auth/login");
  }
});
