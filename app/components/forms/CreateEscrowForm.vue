<script setup lang="ts">
import type { WalletResponse } from "~/types/api";

const emit = defineEmits<{
  success: [];
}>();

const props = defineProps<{
  wallets: WalletResponse[];
}>();

const createEscrow = useCreateEscrow();

const form = reactive({
  wallet_id: "",
  amount: "",
  release_type: "manual" as "manual" | "time_based",
  release_hours: "",
});

const error = ref("");

async function submit() {
  error.value = "";

  if (!form.wallet_id || !form.amount) {
    error.value = "Wallet and amount are required";
    return;
  }

  if (form.release_type === "time_based" && !form.release_hours) {
    error.value = "Release hours required for time-based escrow";
    return;
  }

  try {
    await createEscrow.mutateAsync({
      wallet_id: form.wallet_id,
      amount: parseFloat(form.amount),
      release_type: form.release_type,
      release_hours: form.release_hours ? parseInt(form.release_hours) : undefined,
    });
    emit("success");
  } catch (e: any) {
    error.value = e?.response?.data?.statusMessage || e?.message || "Failed to create escrow";
  }
}
</script>

<template>
  <form class="space-y-4" @submit.prevent="submit">
    <div v-if="error" class="alert-error">
      {{ error }}
    </div>

    <div>
      <label class="mb-1.5 block text-xs font-medium text-slate-500">Wallet</label>
      <select
        v-model="form.wallet_id"
        class="w-full rounded-lg border border-(--border-light) bg-(--bg-input) px-3 py-2.5 text-sm text-(--text-primary) outline-none focus:border-accent"
      >
        <option value="" disabled>Select wallet</option>
        <option v-for="w in wallets" :key="w.id" :value="w.id">
          {{ w.label || w.external_id }} — {{ w.balance?.currency }} {{ w.balance?.available?.toLocaleString() }}
        </option>
      </select>
    </div>

    <div>
      <label class="mb-1.5 block text-xs font-medium text-slate-500">Amount</label>
      <input
        v-model="form.amount"
        type="number"
        min="1"
        step="0.01"
        placeholder="1000"
        class="w-full rounded-lg border border-(--border-light) bg-(--bg-input) px-3 py-2.5 text-sm text-(--text-primary) outline-none focus:border-accent"
      />
    </div>

    <div>
      <label class="mb-1.5 block text-xs font-medium text-slate-500">Release type</label>
      <div class="flex gap-2">
        <button
          type="button"
          class="flex-1 rounded-lg border px-3 py-2 text-sm font-medium transition-colors"
          :class="form.release_type === 'manual'
            ? 'border-accent bg-accent/10 text-accent'
            : 'border-(--border-light) text-slate-500 hover:bg-(--bg-secondary)'"
          @click="form.release_type = 'manual'"
        >
          Manual
        </button>
        <button
          type="button"
          class="flex-1 rounded-lg border px-3 py-2 text-sm font-medium transition-colors"
          :class="form.release_type === 'time_based'
            ? 'border-accent bg-accent/10 text-accent'
            : 'border-(--border-light) text-slate-500 hover:bg-(--bg-secondary)'"
          @click="form.release_type = 'time_based'"
        >
          Time-based
        </button>
      </div>
    </div>

    <div v-if="form.release_type === 'time_based'">
      <label class="mb-1.5 block text-xs font-medium text-slate-500">Release after (hours)</label>
      <input
        v-model="form.release_hours"
        type="number"
        min="1"
        placeholder="48"
        class="w-full rounded-lg border border-(--border-light) bg-(--bg-input) px-3 py-2.5 text-sm text-(--text-primary) outline-none focus:border-accent"
      />
    </div>

    <button
      type="submit"
      :disabled="createEscrow.isPending.value"
      class="btn-primary w-full"
      :class="{ 'opacity-60': createEscrow.isPending.value }"
    >
      {{ createEscrow.isPending.value ? 'Creating...' : 'Create escrow hold' }}
    </button>
  </form>
</template>
