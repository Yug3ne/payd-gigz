<script setup lang="ts">
import { Plus } from "lucide-vue-next";

definePageMeta({
  title: "Escrow",
});

const toast = useToast();
const { data: escrowList, isLoading } = useEscrowList();
const { data: walletList } = useWalletList();
const releaseEscrow = useReleaseEscrow();
const cancelEscrow = useCancelEscrow();

const escrows = computed(() => escrowList.value?.escrows ?? []);
const wallets = computed(() => walletList.value?.wallets ?? []);

const showCreate = ref(false);

function onCreateSuccess() {
  showCreate.value = false;
  toast.success("Escrow hold created");
}

async function handleRelease(id: string) {
  try {
    await releaseEscrow.mutateAsync(id);
    toast.success("Escrow released");
  } catch (e: any) {
    toast.error(e?.response?.data?.statusMessage || "Failed to release escrow");
  }
}

async function handleCancel(id: string) {
  try {
    await cancelEscrow.mutateAsync(id);
    toast.success("Escrow cancelled");
  } catch (e: any) {
    toast.error(e?.response?.data?.statusMessage || "Failed to cancel escrow");
  }
}

function escrowStatusTone(status: string) {
  const map: Record<string, "success" | "warning" | "info" | "neutral"> = {
    held: "warning",
    released: "success",
    cancelled: "neutral",
  };
  return map[status] ?? "neutral";
}
</script>

<template>
  <div class="page-shell space-y-5">
    <AppPageHeader title="Escrow">
      <button class="btn-primary" @click="showCreate = true">
        <Plus class="h-4 w-4" />
        Create hold
      </button>
    </AppPageHeader>

    <div v-if="isLoading" class="space-y-2">
      <div v-for="i in 3" :key="i" class="skeleton h-12 w-full rounded-lg" />
    </div>

    <div v-else-if="escrows.length" class="surface-card overflow-hidden">
      <table class="w-full text-left text-sm">
        <thead>
          <tr class="border-b border-(--border-light) bg-(--bg-secondary)">
            <th class="px-5 py-3 text-xs font-medium text-slate-400">ID</th>
            <th class="px-5 py-3 text-xs font-medium text-slate-400">Amount</th>
            <th class="px-5 py-3 text-xs font-medium text-slate-400">Release type</th>
            <th class="px-5 py-3 text-xs font-medium text-slate-400">Release at</th>
            <th class="px-5 py-3 text-xs font-medium text-slate-400">Status</th>
            <th class="px-5 py-3 text-right text-xs font-medium text-slate-400">Actions</th>
          </tr>
        </thead>
        <tbody>
          <tr
            v-for="escrow in escrows"
            :key="escrow.id"
            class="border-b border-(--border-light) last:border-0"
          >
            <td class="px-5 py-3.5 font-heading text-(--text-primary)">
              {{ escrow.id.slice(0, 8) }}...
            </td>
            <td class="px-5 py-3.5 font-heading text-(--text-primary)">
              {{ escrow.currency }} {{ escrow.amount?.toLocaleString() }}
            </td>
            <td class="px-5 py-3.5 text-slate-500">{{ escrow.release_type }}</td>
            <td class="px-5 py-3.5 text-slate-400">
              {{ escrow.release_at ? new Date(escrow.release_at).toLocaleString() : '—' }}
            </td>
            <td class="px-5 py-3.5">
              <AppStatusPill :tone="escrowStatusTone(escrow.status)">{{ escrow.status }}</AppStatusPill>
            </td>
            <td class="px-5 py-3.5 text-right">
              <div v-if="escrow.status === 'held'" class="flex justify-end gap-2">
                <button
                  class="btn-secondary py-1.5! px-3! text-xs!"
                  :disabled="cancelEscrow.isPending.value"
                  @click="handleCancel(escrow.id)"
                >
                  Cancel
                </button>
                <button
                  class="btn-primary py-1.5! px-3! text-xs!"
                  :disabled="releaseEscrow.isPending.value"
                  @click="handleRelease(escrow.id)"
                >
                  Release
                </button>
              </div>
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <div v-else class="surface-card p-8 text-center text-sm text-slate-400">
      No escrow holds yet
    </div>

    <AppSlideOver v-model:open="showCreate" title="Create escrow hold">
      <FormsCreateEscrowForm :wallets="wallets" @success="onCreateSuccess" />
    </AppSlideOver>
  </div>
</template>
