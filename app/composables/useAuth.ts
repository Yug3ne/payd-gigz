import { authService } from "~/services/auth";

export function useAuthState() {
  return useState<{
    user: { id: string; name: string; email: string } | null;
    tenant: { id: string; name: string; slug: string; payd_account_username: string | null } | null;
    loaded: boolean;
  }>("auth-state", () => ({
    user: null,
    tenant: null,
    loaded: false,
  }));
}

export async function refreshAuth() {
  const state = useAuthState();
  try {
    const { data } = await authService.me();
    state.value.user = data.user;
    state.value.tenant = data.tenant;
  } catch {
    state.value.user = null;
    state.value.tenant = null;
  } finally {
    state.value.loaded = true;
  }
  return state.value;
}
