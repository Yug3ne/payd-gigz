import { useQuery } from "@tanstack/vue-query";
import { transactionService } from "~/services/transactions";
import type { TransactionListParams } from "~/types/api";

export const transactionKeys = {
  all: ["transactions"] as const,
  lists: () => [...transactionKeys.all, "list"] as const,
  list: (params?: TransactionListParams) => [...transactionKeys.lists(), params] as const,
  details: () => [...transactionKeys.all, "detail"] as const,
  detail: (id: string) => [...transactionKeys.details(), id] as const,
  treasury: () => [...transactionKeys.all, "treasury"] as const,
  commissions: () => [...transactionKeys.all, "commissions"] as const,
};

export function useTransactionList(params?: Ref<TransactionListParams | undefined>) {
  return useQuery({
    queryKey: computed(() => transactionKeys.list(params?.value)),
    queryFn: () => transactionService.list(params?.value).then((r) => r.data),
  });
}

export function useTransaction(id: Ref<string>) {
  return useQuery({
    queryKey: computed(() => transactionKeys.detail(id.value)),
    queryFn: () => transactionService.get(id.value).then((r) => r.data),
    enabled: computed(() => !!id.value),
  });
}

export function useTreasurySummary() {
  return useQuery({
    queryKey: transactionKeys.treasury(),
    queryFn: () => transactionService.treasurySummary().then((r) => r.data),
  });
}

export function useCommissions() {
  return useQuery({
    queryKey: transactionKeys.commissions(),
    queryFn: () => transactionService.commissions().then((r) => r.data),
  });
}
