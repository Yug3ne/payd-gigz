import { useQuery, useMutation, useQueryClient } from "@tanstack/vue-query";
import { userService } from "~/services/users";

export const userKeys = {
  all: ["users"] as const,
  lists: () => [...userKeys.all, "list"] as const,
  list: (role?: string) => [...userKeys.lists(), role] as const,
  detail: (id: string) => [...userKeys.all, "detail", id] as const,
};

export function useUserList(role?: Ref<string | undefined>) {
  return useQuery({
    queryKey: computed(() => userKeys.list(role?.value)),
    queryFn: () => userService.list(role?.value ? { role: role.value } : undefined).then((r) => r.data),
  });
}

export function useCreateUser() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: any) => userService.create(payload).then((r) => r.data),
    onSuccess: () => qc.invalidateQueries({ queryKey: userKeys.lists() }),
  });
}
