import { useApi } from "./api";
import type { AuthMeResponse } from "~/types/api";

export const authService = {
  me: () => useApi().get<AuthMeResponse>("/auth/me"),
  login: (payload: { email: string; password: string }) =>
    useApi().post<AuthMeResponse>("/auth/login", payload),
  register: (payload: { name: string; email: string; password: string; tenant_name: string }) =>
    useApi().post<AuthMeResponse>("/auth/register", payload),
  logout: () => useApi().post("/auth/logout"),
};
