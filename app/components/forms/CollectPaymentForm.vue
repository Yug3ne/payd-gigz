<script setup lang="ts">
import type { WalletResponse } from "~/types/api";

const emit = defineEmits<{
  success: [{ checkoutUrl?: string | null }];
}>();

const props = defineProps<{
  wallets: WalletResponse[];
}>();

const collectMpesa = useCollectMpesa();
const collectCard = useCollectCard();

const method = ref<"mpesa" | "card">("mpesa");
const form = reactive({
  wallet_id: "",
  phone_number: "",
  amount: "",
  narration: "",
  escrow: false,
});

const loading = computed(() => collectMpesa.isPending.value || collectCard.isPending.value);
const error = ref("");

async function submit() {
  error.value = "";

  if (!form.wallet_id || !form.phone_number || !form.amount || !form.narration) {
    error.value = "All fields are required";
    return;
  }

  const payload = {
    wallet_id: form.wallet_id,
    phone_number: form.phone_number,
    amount: parseFloat(form.amount),
    narration: form.narration,
    escrow: form.escrow,
  };

  try {
    if (method.value === "mpesa") {
      const result = await collectMpesa.mutateAsync(payload);
      emit("success", { checkoutUrl: null });
    } else {
      const result = await collectCard.mutateAsync(payload);
      if (result.checkout_url) {
        emit("success", { checkoutUrl: result.checkout_url });
      } else {
        emit("success", { checkoutUrl: null });
      }
    }
  } catch (e: any) {
    error.value = e?.response?.data?.statusMessage || e?.message || "Collection failed";
  }
}
</script>

<template>
  <form class="space-y-4" @submit.prevent="submit">
    <div v-if="error" class="alert-error">
      {{ error }}
    </div>

    <!-- Method -->
    <div>
      <label class="mb-1.5 block text-xs font-medium text-slate-500">Method</label>
      <div class="flex gap-2">
        <button
          type="button"
          class="flex-1 rounded-lg border px-3 py-2 text-sm font-medium transition-colors"
          :class="method === 'mpesa'
            ? 'border-accent bg-accent/10 text-accent'
            : 'border-(--border-light) text-slate-500 hover:bg-(--bg-secondary)'"
          @click="method = 'mpesa'"
        >
          M-Pesa STK
        </button>
        <button
          type="button"
          class="flex-1 rounded-lg border px-3 py-2 text-sm font-medium transition-colors"
          :class="method === 'card'
            ? 'border-accent bg-accent/10 text-accent'
            : 'border-(--border-light) text-slate-500 hover:bg-(--bg-secondary)'"
          @click="method = 'card'"
        >
          Card
        </button>
      </div>
    </div>

    <!-- Wallet -->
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

    <!-- Phone -->
    <div>
      <label class="mb-1.5 block text-xs font-medium text-slate-500">Phone number</label>
      <input
        v-model="form.phone_number"
        type="tel"
        placeholder="0712345678"
        class="w-full rounded-lg border border-(--border-light) bg-(--bg-input) px-3 py-2.5 text-sm text-(--text-primary) outline-none focus:border-accent"
      />
    </div>

    <!-- Amount -->
    <div>
      <label class="mb-1.5 block text-xs font-medium text-slate-500">Amount</label>
      <input
        v-model="form.amount"
        type="number"
        :min="method === 'card' ? 100 : 1"
        step="0.01"
        placeholder="1000"
        class="w-full rounded-lg border border-(--border-light) bg-(--bg-input) px-3 py-2.5 text-sm text-(--text-primary) outline-none focus:border-accent"
      />
      <p v-if="method === 'card'" class="mt-1 text-xs text-slate-400">Minimum KES 100 for card</p>
    </div>

    <!-- Narration -->
    <div>
      <label class="mb-1.5 block text-xs font-medium text-slate-500">Narration</label>
      <input
        v-model="form.narration"
        type="text"
        placeholder="Payment description"
        class="w-full rounded-lg border border-(--border-light) bg-(--bg-input) px-3 py-2.5 text-sm text-(--text-primary) outline-none focus:border-accent"
      />
    </div>

    <!-- Escrow toggle -->
    <label class="flex items-center gap-2.5">
      <input
        v-model="form.escrow"
        type="checkbox"
        class="h-4 w-4 rounded border-(--border-light) accent-accent"
      />
      <span class="text-sm text-(--text-primary)">Hold in escrow</span>
    </label>

    <button
      type="submit"
      :disabled="loading"
      class="btn-primary w-full"
      :class="{ 'opacity-60': loading }"
    >
      {{ loading ? 'Processing...' : method === 'card' ? 'Get checkout link' : 'Send STK push' }}
    </button>
  </form>
</template>
