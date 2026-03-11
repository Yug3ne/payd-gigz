import { useQuery, useMutation, useQueryClient } from "@tanstack/vue-query";
import { walletService } from "~/services/wallets";
import type {
  PaginationParams,
  WalletCreateRequest,
  WalletUpdateRequest,
} from "~/types/api";

export const walletKeys = {
  all: ["wallets"] as const,
  lists: () => [...walletKeys.all, "list"] as const,
  list: (params?: PaginationParams) => [...walletKeys.lists(), params] as const,
  details: () => [...walletKeys.all, "detail"] as const,
  detail: (id: string) => [...walletKeys.details(), id] as const,
  balance: (id: string) => [...walletKeys.all, "balance", id] as const,
};

export function useWalletList(params?: Ref<PaginationParams | undefined>) {
  return useQuery({
    queryKey: computed(() => walletKeys.list(params?.value)),
    queryFn: () => walletService.list(params?.value).then((r) => r.data),
  });
}

export function useWallet(id: Ref<string>) {
  return useQuery({
    queryKey: computed(() => walletKeys.detail(id.value)),
    queryFn: () => walletService.get(id.value).then((r) => r.data),
    enabled: computed(() => !!id.value),
  });
}

export function useWalletBalance(id: Ref<string>) {
  return useQuery({
    queryKey: computed(() => walletKeys.balance(id.value)),
    queryFn: () => walletService.getBalance(id.value).then((r) => r.data),
    enabled: computed(() => !!id.value),
  });
}

export function useCreateWallet() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: WalletCreateRequest) =>
      walletService.create(payload).then((r) => r.data),
    onSuccess: () => qc.invalidateQueries({ queryKey: walletKeys.lists() }),
  });
}

export function useUpdateWallet() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: WalletUpdateRequest }) =>
      walletService.update(id, payload).then((r) => r.data),
    onSuccess: (_data, { id }) => {
      qc.invalidateQueries({ queryKey: walletKeys.detail(id) });
      qc.invalidateQueries({ queryKey: walletKeys.lists() });
    },
  });
}

export function useDeactivateWallet() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => walletService.deactivate(id).then((r) => r.data),
    onSuccess: () => qc.invalidateQueries({ queryKey: walletKeys.all }),
  });
}

export function useReactivateWallet() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => walletService.reactivate(id).then((r) => r.data),
    onSuccess: () => qc.invalidateQueries({ queryKey: walletKeys.all }),
  });
}
