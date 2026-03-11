<script setup lang="ts">
import type { WalletResponse } from "~/types/api";

const props = defineProps<{
  wallet: WalletResponse;
}>();

const walletId = computed(() => props.wallet.id);
const { data: balance } = useWalletBalance(walletId);
</script>

<template>
  <div class="flex items-center justify-between gap-3 rounded-lg border border-(--border-light) bg-(--bg-secondary) p-3.5">
    <div>
      <p class="font-heading text-sm text-(--text-primary)">{{ wallet.label || wallet.external_id }}</p>
      <p v-if="balance" class="mt-0.5 text-xs text-slate-400">
        {{ balance.currency }} {{ balance.available.toLocaleString(undefined, { minimumFractionDigits: 2 }) }} available
      </p>
      <div v-else class="skeleton mt-1 h-3 w-20 rounded" />
    </div>
    <template v-if="balance">
      <p class="font-heading text-sm text-(--text-primary)">
        {{ balance.currency }} {{ balance.total.toLocaleString(undefined, { minimumFractionDigits: 2 }) }}
      </p>
    </template>
    <div v-else class="skeleton h-4 w-16 rounded" />
  </div>
</template>
