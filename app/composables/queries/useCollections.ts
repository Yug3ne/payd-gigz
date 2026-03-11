import { useMutation, useQueryClient } from "@tanstack/vue-query";
import { collectionService } from "~/services/collections";
import { walletKeys } from "./useWallets";
import type {
  MpesaCollectionRequest,
  PanAfricanCollectionRequest,
  CardCollectionRequest,
} from "~/types/api";

export function useCollectMpesa() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: MpesaCollectionRequest) =>
      collectionService.mpesa(payload).then((r) => r.data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: walletKeys.all });
      qc.invalidateQueries({ queryKey: ["transactions"] });
    },
  });
}

export function useCollectPanAfrican() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: PanAfricanCollectionRequest) =>
      collectionService.panAfrican(payload).then((r) => r.data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: walletKeys.all });
      qc.invalidateQueries({ queryKey: ["transactions"] });
    },
  });
}

export function useCollectCard() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: CardCollectionRequest) =>
      collectionService.card(payload).then((r) => r.data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: walletKeys.all });
      qc.invalidateQueries({ queryKey: ["transactions"] });
    },
  });
}
