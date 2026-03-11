import { useQuery, useMutation, useQueryClient } from "@tanstack/vue-query";
import { settingsService } from "~/services/settings";
import type { IntegratorSettingsUpdateRequest } from "~/types/api";

export const settingsKeys = {
  all: ["settings"] as const,
};

export function useSettings() {
  return useQuery({
    queryKey: settingsKeys.all,
    queryFn: () => settingsService.get().then((r) => r.data),
  });
}

export function useUpdateSettings() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: IntegratorSettingsUpdateRequest) =>
      settingsService.update(payload).then((r) => r.data),
    onSuccess: () => qc.invalidateQueries({ queryKey: settingsKeys.all }),
  });
}
