import { useQuery, useMutation, useQueryClient } from "@tanstack/vue-query";
import { gigService, type GigPayoutRequest } from "~/services/gigs";
import { walletKeys } from "./useWallets";
import { escrowKeys } from "./useEscrows";

export const gigKeys = {
  all: ["gigs"] as const,
  lists: () => [...gigKeys.all, "list"] as const,
  details: () => [...gigKeys.all, "detail"] as const,
  detail: (id: string) => [...gigKeys.details(), id] as const,
};

export function useGigList() {
  return useQuery({
    queryKey: gigKeys.lists(),
    queryFn: () => gigService.list().then((r) => r.data),
  });
}

export function useGig(id: Ref<string>) {
  return useQuery({
    queryKey: computed(() => gigKeys.detail(id.value)),
    queryFn: () => gigService.get(id.value).then((r) => r.data),
    enabled: computed(() => !!id.value),
  });
}

export function useCreateGig() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: any) => gigService.create(payload).then((r) => r.data),
    onSuccess: () => qc.invalidateQueries({ queryKey: gigKeys.lists() }),
  });
}

export function useUpdateGig() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: any }) =>
      gigService.update(id, payload).then((r) => r.data),
    onSuccess: (_data, { id }) => {
      qc.invalidateQueries({ queryKey: gigKeys.detail(id) });
      qc.invalidateQueries({ queryKey: gigKeys.lists() });
    },
  });
}

export function useAddMilestone() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ gigId, payload }: { gigId: string; payload: any }) =>
      gigService.addMilestone(gigId, payload).then((r) => r.data),
    onSuccess: (_data, { gigId }) => {
      qc.invalidateQueries({ queryKey: gigKeys.detail(gigId) });
    },
  });
}

export function useUpdateMilestone() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({
      gigId,
      milestoneId,
      payload,
    }: {
      gigId: string;
      milestoneId: string;
      payload: any;
    }) =>
      gigService.updateMilestone(gigId, milestoneId, payload).then((r) => r.data),
    onSuccess: (_data, { gigId }) => {
      qc.invalidateQueries({ queryKey: gigKeys.detail(gigId) });
    },
  });
}

export function useDeleteMilestone() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({
      gigId,
      milestoneId,
    }: {
      gigId: string;
      milestoneId: string;
    }) => gigService.deleteMilestone(gigId, milestoneId).then((r) => r.data),
    onSuccess: (_data, { gigId }) => {
      qc.invalidateQueries({ queryKey: gigKeys.detail(gigId) });
    },
  });
}

export function useGigPayout() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({
      gigId,
      payload,
    }: {
      gigId: string;
      payload: GigPayoutRequest;
    }) => gigService.payout(gigId, payload).then((r) => r.data),
    onSuccess: (_data, { gigId }) => {
      qc.invalidateQueries({ queryKey: gigKeys.detail(gigId) });
      qc.invalidateQueries({ queryKey: gigKeys.lists() });
      qc.invalidateQueries({ queryKey: walletKeys.all });
      qc.invalidateQueries({ queryKey: escrowKeys.all });
      qc.invalidateQueries({ queryKey: ["transactions"] });
    },
  });
}
