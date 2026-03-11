<script setup lang="ts">
import type { WalletResponse } from "~/types/api";

const props = defineProps<{
  wallet: WalletResponse;
}>();

const walletId = computed(() => props.wallet.id);
const { data: balance } = useWalletBalance(walletId);
</script>

<template>
  <article class="surface-card-hover cursor-pointer p-5">
    <div class="flex items-center justify-between gap-3">
      <h3 class="font-heading text-base text-(--text-primary)">{{ wallet.label || wallet.external_id }}</h3>
      <AppStatusPill :tone="wallet.is_active ? 'success' : 'neutral'">
        {{ wallet.is_active ? 'Active' : 'Inactive' }}
      </AppStatusPill>
    </div>
    <p class="mt-1 text-xs text-slate-400">{{ wallet.external_id }}</p>
    <template v-if="balance">
      <p class="mt-4 font-heading text-2xl text-(--text-primary)">
        {{ balance.currency }} {{ balance.total.toLocaleString(undefined, { minimumFractionDigits: 2 }) }}
      </p>
      <div class="mt-1 flex gap-3 text-xs text-slate-400">
        <span>{{ balance.available.toLocaleString(undefined, { minimumFractionDigits: 2 }) }} available</span>
        <span v-if="balance.escrowed">{{ balance.escrowed.toLocaleString(undefined, { minimumFractionDigits: 2 }) }} escrowed</span>
      </div>
    </template>
    <template v-else>
      <div class="mt-4">
        <div class="skeleton h-7 w-32 rounded" />
        <div class="skeleton mt-1.5 h-3.5 w-24 rounded" />
      </div>
    </template>
  </article>
</template>
