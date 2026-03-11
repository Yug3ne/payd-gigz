import { useQuery, useMutation, useQueryClient } from "@tanstack/vue-query";
import { escrowService } from "~/services/escrows";
import { walletKeys } from "./useWallets";
import type { EscrowCreateRequest, EscrowListParams } from "~/types/api";

export const escrowKeys = {
  all: ["escrows"] as const,
  lists: () => [...escrowKeys.all, "list"] as const,
  list: (params?: EscrowListParams) => [...escrowKeys.lists(), params] as const,
  details: () => [...escrowKeys.all, "detail"] as const,
  detail: (id: string) => [...escrowKeys.details(), id] as const,
};

export function useEscrowList(params?: Ref<EscrowListParams | undefined>) {
  return useQuery({
    queryKey: computed(() => escrowKeys.list(params?.value)),
    queryFn: () => escrowService.list(params?.value).then((r) => r.data),
  });
}

export function useEscrow(id: Ref<string>) {
  return useQuery({
    queryKey: computed(() => escrowKeys.detail(id.value)),
    queryFn: () => escrowService.get(id.value).then((r) => r.data),
    enabled: computed(() => !!id.value),
  });
}

export function useCreateEscrow() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: EscrowCreateRequest) =>
      escrowService.create(payload).then((r) => r.data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: escrowKeys.all });
      qc.invalidateQueries({ queryKey: walletKeys.all });
      qc.invalidateQueries({ queryKey: ["transactions"] });
    },
  });
}

export function useReleaseEscrow() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => escrowService.release(id).then((r) => r.data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: escrowKeys.all });
      qc.invalidateQueries({ queryKey: walletKeys.all });
      qc.invalidateQueries({ queryKey: ["transactions"] });
    },
  });
}

export function useCancelEscrow() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => escrowService.cancel(id).then((r) => r.data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: escrowKeys.all });
      qc.invalidateQueries({ queryKey: walletKeys.all });
      qc.invalidateQueries({ queryKey: ["transactions"] });
    },
  });
}
