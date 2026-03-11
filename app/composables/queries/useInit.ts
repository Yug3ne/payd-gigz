import { useMutation, useQueryClient } from "@tanstack/vue-query";
import { initService } from "~/services/init";
import type { InitRequest } from "~/types/api";
import { settingsKeys } from "./useSettings";

export function useInitialize() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: InitRequest) =>
      initService.initialize(payload).then((r) => r.data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: settingsKeys.all });
    },
  });
}
