import { useQuery } from "@tanstack/vue-query";
import { networkService } from "~/services/networks";
import type { NetworkGroupedParams } from "~/types/api";

export const networkKeys = {
  all: ["networks"] as const,
  grouped: (params: NetworkGroupedParams) => [...networkKeys.all, "grouped", params] as const,
};

export function useNetworksGrouped(params: Ref<NetworkGroupedParams>) {
  return useQuery({
    queryKey: computed(() => networkKeys.grouped(params.value)),
    queryFn: () => networkService.getGrouped(params.value).then((r) => r.data),
    enabled: computed(() => !!params.value.transaction_type && !!params.value.dial_code),
  });
}
