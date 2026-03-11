<script setup lang="ts">
definePageMeta({
  title: "Approvals",
});

const toast = useToast();
const { data: payoutList, isLoading } = usePayoutList(
  ref({ status: "requires_approval" as const }),
);
const approvePayout = useApprovePayout();
const rejectPayout = useRejectPayout();

const approvals = computed(() => payoutList.value?.transactions ?? []);

async function handleApprove(id: string) {
  try {
    await approvePayout.mutateAsync(id);
    toast.success("Payout approved");
  } catch (e: any) {
    toast.error(e?.response?.data?.statusMessage || "Failed to approve payout");
  }
}

async function handleReject(id: string) {
  try {
    await rejectPayout.mutateAsync(id);
    toast.success("Payout rejected");
  } catch (e: any) {
    toast.error(e?.response?.data?.statusMessage || "Failed to reject payout");
  }
}
</script>

<template>
  <div class="page-shell space-y-5">
    <AppPageHeader title="Approvals" />

    <div v-if="isLoading" class="space-y-2">
      <div v-for="i in 3" :key="i" class="skeleton h-12 w-full rounded-lg" />
    </div>

    <div v-else-if="approvals.length" class="surface-card overflow-hidden">
      <table class="w-full text-left text-sm">
        <thead>
          <tr class="border-b border-(--border-light) bg-(--bg-secondary)">
            <th class="px-5 py-3 text-xs font-medium text-slate-400">Reference</th>
            <th class="px-5 py-3 text-xs font-medium text-slate-400">Channel</th>
            <th class="px-5 py-3 text-xs font-medium text-slate-400">Amount</th>
            <th class="px-5 py-3 text-xs font-medium text-slate-400">Date</th>
            <th class="px-5 py-3 text-xs font-medium text-slate-400">Status</th>
            <th class="px-5 py-3 text-right text-xs font-medium text-slate-400">Actions</th>
          </tr>
        </thead>
        <tbody>
          <tr
            v-for="tx in approvals"
            :key="tx.id"
            class="border-b border-(--border-light) last:border-0"
          >
            <td class="px-5 py-3.5 font-heading text-(--text-primary)">
              {{ tx.payd_transaction_ref || tx.id.slice(0, 8) }}
            </td>
            <td class="px-5 py-3.5 text-slate-500">{{ tx.channel || '—' }}</td>
            <td class="px-5 py-3.5 font-heading text-(--text-primary)">
              {{ tx.currency }} {{ tx.amount?.toLocaleString() }}
            </td>
            <td class="px-5 py-3.5 text-slate-400">{{ new Date(tx.created_at).toLocaleString() }}</td>
            <td class="px-5 py-3.5">
              <AppStatusPill tone="warning">{{ tx.status }}</AppStatusPill>
            </td>
            <td class="px-5 py-3.5 text-right">
              <div class="flex justify-end gap-2">
                <button
                  class="btn-danger py-1.5! px-3! text-xs!"
                  :disabled="rejectPayout.isPending.value"
                  @click="handleReject(tx.id)"
                >
                  Reject
                </button>
                <button
                  class="btn-primary py-1.5! px-3! text-xs!"
                  :disabled="approvePayout.isPending.value"
                  @click="handleApprove(tx.id)"
                >
                  Approve
                </button>
              </div>
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <div v-else class="surface-card p-8 text-center text-sm text-slate-400">
      No pending approvals
    </div>
  </div>
</template>
