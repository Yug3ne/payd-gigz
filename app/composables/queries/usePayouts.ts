import { useQuery, useMutation, useQueryClient } from "@tanstack/vue-query";
import { payoutService } from "~/services/payouts";
import { walletKeys } from "./useWallets";
import type {
  MpesaPayoutRequest,
  PanAfricanPayoutRequest,
  MerchantPayoutRequest,
  PayoutListParams,
} from "~/types/api";

export const payoutKeys = {
  all: ["payouts"] as const,
  lists: () => [...payoutKeys.all, "list"] as const,
  list: (params?: PayoutListParams) => [...payoutKeys.lists(), params] as const,
};

export function usePayoutList(params?: Ref<PayoutListParams | undefined>) {
  return useQuery({
    queryKey: computed(() => payoutKeys.list(params?.value)),
    queryFn: () => payoutService.list(params?.value).then((r) => r.data),
  });
}

export function usePayoutMpesa() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: MpesaPayoutRequest) =>
      payoutService.mpesa(payload).then((r) => r.data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: walletKeys.all });
      qc.invalidateQueries({ queryKey: payoutKeys.all });
      qc.invalidateQueries({ queryKey: ["transactions"] });
    },
  });
}

export function usePayoutPanAfrican() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: PanAfricanPayoutRequest) =>
      payoutService.panAfrican(payload).then((r) => r.data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: walletKeys.all });
      qc.invalidateQueries({ queryKey: payoutKeys.all });
      qc.invalidateQueries({ queryKey: ["transactions"] });
    },
  });
}

export function usePayoutMerchant() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: MerchantPayoutRequest) =>
      payoutService.merchant(payload).then((r) => r.data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: walletKeys.all });
      qc.invalidateQueries({ queryKey: payoutKeys.all });
      qc.invalidateQueries({ queryKey: ["transactions"] });
    },
  });
}

export function useApprovePayout() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => payoutService.approve(id).then((r) => r.data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: walletKeys.all });
      qc.invalidateQueries({ queryKey: payoutKeys.all });
      qc.invalidateQueries({ queryKey: ["transactions"] });
    },
  });
}

export function useRejectPayout() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => payoutService.reject(id).then((r) => r.data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: payoutKeys.all });
      qc.invalidateQueries({ queryKey: ["transactions"] });
    },
  });
}
