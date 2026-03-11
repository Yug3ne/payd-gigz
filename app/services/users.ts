import { useApi } from "./api";

export const userService = {
  list: (params?: { role?: string }) => useApi().get("/users", { params }),
  get: (id: string) => useApi().get(`/users/${id}`),
  create: (payload: any) => useApi().post("/users", payload),
};
