<script setup lang="ts">
import { Lock, AlertCircle } from "lucide-vue-next";
import type { WalletResponse } from "~/types/api";

interface GigMilestone {
  id: string;
  name: string;
  amount: number;
  status: string;
  escrowId: string | null;
  dueAt: string | null;
}

interface GigDetail {
  id: string;
  title: string;
  currency: string;
  budget: number;
  payoutRail: string | null;
  client: string;
  clientWalletId: string | null;
  talent: string;
  talentPhone: string | null;
  milestones: GigMilestone[];
  fundedAmount: number;
  escrowedAmount: number;
  releasedAmount: number;
}

const props = defineProps<{
  gig?: GigDetail;
  wallets: WalletResponse[];
}>();

const emit = defineEmits<{
  success: [{ requiresApproval: boolean }];
}>();

const gigPayout = useGigPayout();

const mode = ref<"all" | "milestones">("all");
const selectedIds = ref(new Set<string>());

const payableStatuses = ["funded", "escrowed", "released"];

const payableMilestones = computed(() =>
  props.gig?.milestones.filter((m) => payableStatuses.includes(m.status)) ?? [],
);

const hasMilestones = computed(() => (props.gig?.milestones.length ?? 0) > 0);

function toggleMilestone(id: string) {
  const next = new Set(selectedIds.value);
  if (next.has(id)) next.delete(id);
  else next.add(id);
  selectedIds.value = next;
}

const targetMilestones = computed(() => {
  if (mode.value === "all") return payableMilestones.value;
  return payableMilestones.value.filter((m) => selectedIds.value.has(m.id));
});

const totalAmount = computed(() => {
  if (!hasMilestones.value) return props.gig?.budget ?? 0;
  return targetMilestones.value.reduce((sum, m) => sum + m.amount, 0);
});

const escrowCount = computed(
  () =>
    targetMilestones.value.filter(
      (m) => m.status === "escrowed" && m.escrowId,
    ).length,
);

const sourceWallet = computed(() =>
  props.wallets.find((w) => w.id === form.wallet_id),
);

const form = reactive({
  wallet_id: "",
  phone_number: "",
  narration: "",
});

watch(
  () => props.gig,
  (g) => {
    if (!g) return;
    form.wallet_id = g.clientWalletId || "";
    form.phone_number = g.talentPhone || "";
    form.narration = `Payment for ${g.title}`;
  },
  { immediate: true },
);

const error = ref("");

const missingWallet = computed(() => !form.wallet_id);
const missingPhone = computed(() => !form.phone_number);
const noPayable = computed(
  () => hasMilestones.value && payableMilestones.value.length === 0,
);

async function submit() {
  error.value = "";

  if (missingWallet.value) {
    error.value = "No source wallet. Assign a wallet to the client first.";
    return;
  }
  if (missingPhone.value) {
    error.value =
      "No recipient phone number. Add a phone number to the talent first.";
    return;
  }
  if (
    hasMilestones.value &&
    mode.value === "milestones" &&
    selectedIds.value.size === 0
  ) {
    error.value = "Select at least one milestone";
    return;
  }
  if (totalAmount.value <= 0) {
    error.value = "Payout amount must be greater than zero";
    return;
  }

  if (!props.gig) {
    error.value = "No gig selected. Start a payout from a gig detail page.";
    return;
  }

  try {
    const result = await gigPayout.mutateAsync({
      gigId: props.gig.id,
      payload: {
        mode: mode.value,
        milestone_ids:
          mode.value === "milestones"
            ? [...selectedIds.value]
            : undefined,
        wallet_id: form.wallet_id,
        phone_number: form.phone_number,
        narration: form.narration,
      },
    });
    emit("success", {
      requiresApproval: result.status === "requires_approval",
    });
  } catch (e: any) {
    error.value =
      e?.response?.data?.statusMessage || e?.message || "Payout failed";
  }
}
</script>

<template>
  <div class="space-y-5">
    <div
      v-if="error"
      class="alert-error"
    >
      {{ error }}
    </div>

    <div
      v-if="noPayable"
      class="alert-warning flex items-start gap-2.5"
    >
      <AlertCircle class="mt-0.5 h-4 w-4 shrink-0" />
      <span>No payable milestones. All milestones are either pending or already paid.</span>
    </div>

    <!-- Summary -->
    <div
      v-if="gig"
      class="space-y-2.5 rounded-lg border border-(--border-light) bg-(--bg-secondary) p-4"
    >
      <div class="flex items-center justify-between text-sm">
        <span class="text-slate-400">Gig</span>
        <span class="font-heading text-(--text-primary)">{{
          gig.title
        }}</span>
      </div>
      <div class="flex items-center justify-between text-sm">
        <span class="text-slate-400">Talent</span>
        <span class="font-heading text-(--text-primary)">{{
          gig.talent
        }}</span>
      </div>
      <div class="flex items-center justify-between text-sm">
        <span class="text-slate-400">From wallet</span>
        <span
          class="font-heading text-(--text-primary)"
          :class="{ 'text-red-500': missingWallet }"
        >
          {{
            sourceWallet
              ? sourceWallet.label || sourceWallet.external_id
              : "Not assigned"
          }}
        </span>
      </div>
      <div
        v-if="sourceWallet?.balance"
        class="flex items-center justify-between text-sm"
      >
        <span class="text-slate-400">Available</span>
        <span class="font-heading text-(--text-primary)">
          {{ sourceWallet.balance.currency }}
          {{ sourceWallet.balance.available.toLocaleString() }}
        </span>
      </div>
      <div class="flex items-center justify-between text-sm">
        <span class="text-slate-400">Payout via</span>
        <span class="font-heading text-(--text-primary)">{{
          gig.payoutRail || "M-Pesa"
        }}</span>
      </div>
    </div>
    <div
      v-else
      class="alert-warning"
    >
      No gig selected. Open a gig to initiate a payout.
    </div>

    <!-- Mode toggle -->
    <div v-if="gig && hasMilestones && !noPayable">
      <label class="mb-1.5 block text-xs font-medium text-slate-500"
        >Payout mode</label
      >
      <div class="flex gap-2">
        <button
          type="button"
          class="flex-1 rounded-lg border px-3 py-2 text-sm font-medium transition-colors"
          :class="
            mode === 'all'
              ? 'border-(--color-accent) bg-(--color-accent)/10 text-(--color-accent)'
              : 'border-(--border-light) text-slate-500 hover:bg-(--bg-secondary)'
          "
          @click="mode = 'all'"
        >
          Pay all
        </button>
        <button
          type="button"
          class="flex-1 rounded-lg border px-3 py-2 text-sm font-medium transition-colors"
          :class="
            mode === 'milestones'
              ? 'border-(--color-accent) bg-(--color-accent)/10 text-(--color-accent)'
              : 'border-(--border-light) text-slate-500 hover:bg-(--bg-secondary)'
          "
          @click="mode = 'milestones'"
        >
          Per milestone
        </button>
      </div>
    </div>

    <!-- Milestones list -->
    <div v-if="gig && hasMilestones && payableMilestones.length > 0">
      <label class="mb-1.5 block text-xs font-medium text-slate-500">
        {{ mode === "all" ? "Milestones included" : "Select milestones" }}
      </label>
      <div class="space-y-1.5">
        <button
          v-for="m in payableMilestones"
          :key="m.id"
          type="button"
          class="flex w-full items-center gap-3 rounded-lg border px-3 py-2.5 text-left text-sm transition-colors"
          :class="
            mode === 'all' || selectedIds.has(m.id)
              ? 'border-(--color-accent)/40 bg-(--color-accent)/5'
              : 'border-(--border-light) hover:bg-(--bg-secondary)'
          "
          :disabled="mode === 'all'"
          @click="mode === 'milestones' ? toggleMilestone(m.id) : undefined"
        >
          <input
            v-if="mode === 'milestones'"
            type="checkbox"
            :checked="selectedIds.has(m.id)"
            class="pointer-events-none rounded border-slate-300 text-(--color-accent)"
            tabindex="-1"
          />
          <span
            class="flex-1 truncate font-heading text-(--text-primary)"
          >
            {{ m.name }}
          </span>
          <span
            v-if="m.status === 'escrowed' && m.escrowId"
            class="flex items-center gap-1 text-xs text-amber-600"
            title="Held in escrow — will be released"
          >
            <Lock class="h-3 w-3" />
            Escrowed
          </span>
          <span
            v-else
            class="text-xs capitalize text-slate-400"
          >
            {{ m.status }}
          </span>
          <span class="font-heading text-(--text-primary)">
            {{ gig.currency }} {{ m.amount.toLocaleString() }}
          </span>
        </button>
      </div>
    </div>

    <!-- Editable fields -->
    <div>
      <label class="mb-1.5 block text-xs font-medium text-slate-500"
        >Recipient phone</label
      >
      <input
        v-model="form.phone_number"
        type="tel"
        placeholder="0712345678"
        class="w-full rounded-lg border border-(--border-light) bg-(--bg-input) px-3 py-2.5 text-sm text-(--text-primary) outline-none focus:border-(--color-accent)"
      />
    </div>

    <div>
      <label class="mb-1.5 block text-xs font-medium text-slate-500"
        >Narration</label
      >
      <input
        v-model="form.narration"
        type="text"
        class="w-full rounded-lg border border-(--border-light) bg-(--bg-input) px-3 py-2.5 text-sm text-(--text-primary) outline-none focus:border-(--color-accent)"
      />
    </div>

    <!-- Wallet override (collapsed by default) -->
    <details class="group">
      <summary
        class="cursor-pointer text-xs font-medium text-slate-400 hover:text-slate-600"
      >
        Change source wallet
      </summary>
      <div class="mt-2">
        <select
          v-model="form.wallet_id"
          class="w-full rounded-lg border border-(--border-light) bg-(--bg-input) px-3 py-2.5 text-sm text-(--text-primary) outline-none focus:border-(--color-accent)"
        >
          <option value="" disabled>Select wallet</option>
          <option v-for="w in wallets" :key="w.id" :value="w.id">
            {{ w.label || w.external_id }} — {{ w.balance?.currency }}
            {{ w.balance?.available?.toLocaleString() }}
          </option>
        </select>
      </div>
    </details>

    <!-- Escrow notice -->
    <div
      v-if="escrowCount > 0"
      class="alert-warning flex items-start gap-2.5"
    >
      <Lock class="mt-0.5 h-4 w-4 shrink-0" />
      <span>
        {{ escrowCount }} escrow hold{{ escrowCount > 1 ? "s" : "" }} will be
        released before payout
      </span>
    </div>

    <!-- Total -->
    <div
      v-if="gig"
      class="flex items-center justify-between rounded-lg border border-(--border-light) bg-(--bg-secondary) px-4 py-3"
    >
      <span class="text-sm font-medium text-slate-500">Total payout</span>
      <span class="font-heading text-lg text-(--text-primary)">
        {{ gig.currency }} {{ totalAmount.toLocaleString() }}
      </span>
    </div>

    <!-- Submit -->
    <button
      v-if="gig"
      type="button"
      :disabled="gigPayout.isPending.value || noPayable"
      class="btn-primary w-full"
      :class="{ 'opacity-60': gigPayout.isPending.value || noPayable }"
      @click="submit"
    >
      <template v-if="gigPayout.isPending.value">Processing...</template>
      <template v-else>
        Confirm payout &mdash; {{ gig.currency }}
        {{ totalAmount.toLocaleString() }}
      </template>
    </button>
  </div>
</template>
