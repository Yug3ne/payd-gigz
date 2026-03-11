import { useMutation, useQueryClient } from "@tanstack/vue-query";
import { transferService } from "~/services/transfers";
import { walletKeys } from "./useWallets";
import type { P2PTransferRequest } from "~/types/api";

export function useTransferP2P() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: P2PTransferRequest) =>
      transferService.p2p(payload).then((r) => r.data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: walletKeys.all });
      qc.invalidateQueries({ queryKey: ["transactions"] });
    },
  });
}
