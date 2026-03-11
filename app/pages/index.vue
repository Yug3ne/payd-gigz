<script setup lang="ts">
import {
  ArrowDownToLine,
  ArrowRightLeft,
  ArrowUpRight,
  ChevronDown,
  CreditCard,
  ShieldCheck,
  Wallet,
} from "lucide-vue-next";

definePageMeta({
  title: "Overview",
});

const toast = useToast();
const { data: settings } = useSettings();

const selectedWalletId = ref("");

// Real data
const { data: treasury, isLoading: treasuryLoading } = useTreasurySummary();
const { data: walletList, isLoading: walletsLoading } = useWalletList();

const wallets = computed(() => walletList.value?.wallets ?? []);

const selectedWallet = computed(() =>
  wallets.value.find((w) => w.id === selectedWalletId.value) ?? null,
);

const { data: walletBalance, isLoading: walletBalanceLoading } = useWalletBalance(selectedWalletId);

const txParams = computed(() =>
  selectedWalletId.value ? { wallet_id: selectedWalletId.value } : undefined,
);
const payoutParams = computed(() => ({
  status: "requires_approval" as const,
  ...(selectedWalletId.value ? { wallet_id: selectedWalletId.value } : {}),
}));

const { data: txList, isLoading: txLoading } = useTransactionList(
  txParams as Ref<typeof txParams.value>,
);
const { data: pendingPayouts, isLoading: payoutsLoading } = usePayoutList(payoutParams);

const transactions = computed(() => txList.value?.transactions?.slice(0, 8) ?? []);
const approvals = computed(() => pendingPayouts.value?.transactions ?? []);

// Treasury stats (all-wallets view)
const currency = computed(() => {
  if (selectedWallet.value) return selectedWallet.value.currency ?? "KES";
  if (!treasury.value?.currencies) return "KES";
  return Object.keys(treasury.value.currencies)[0] ?? "KES";
});
const stats = computed(() => {
  const c = treasury.value?.currencies?.[currency.value];
  return c ?? null;
});
const zeroStats = {
  total_wallet_balances: 0,
  total_escrowed: 0,
  total_commissions: 0,
  total_platform_fees: 0,
};
const displayStats = computed(() => stats.value ?? zeroStats);

const statsLoading = computed(() =>
  selectedWalletId.value ? walletBalanceLoading.value : treasuryLoading.value,
);
const needsInitialization = computed(() => !settings.value?.is_initialized);

// Slide-overs
const showCollect = ref(false);
const showPayout = ref(false);
const showEscrow = ref(false);

function onCollectSuccess({ checkoutUrl }: { checkoutUrl?: string | null }) {
  showCollect.value = false;
  if (checkoutUrl) {
    window.open(checkoutUrl, "_blank");
    toast.info("Checkout page opened in new tab");
  } else {
    toast.success("STK push sent — awaiting payment");
  }
}

function onPayoutSuccess({ requiresApproval }: { requiresApproval: boolean }) {
  showPayout.value = false;
  if (requiresApproval) {
    toast.info("Payout queued for approval");
  } else {
    toast.success("Payout initiated");
  }
}

function onEscrowSuccess() {
  showEscrow.value = false;
  toast.success("Escrow hold created");
}

function fmtAmount(value: number | undefined, cur: string) {
  if (value === undefined) return "—";
  return `${cur} ${value.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

function statusTone(status: string) {
  const map: Record<string, "success" | "warning" | "info" | "neutral"> = {
    completed: "success",
    processing: "info",
    pending: "info",
    failed: "warning",
    requires_approval: "warning",
    cancelled: "neutral",
    expired: "neutral",
  };
  return map[status] ?? "neutral";
}
</script>

<template>
  <div class="page-shell space-y-5">
    <!-- Wallet switcher + Stat cards -->
    <section>
      <div v-if="wallets.length > 1" class="mb-3">
        <div class="relative inline-block">
          <select
            v-model="selectedWalletId"
            class="form-input appearance-none pr-9 font-heading text-sm"
          >
            <option value="">All wallets</option>
            <option v-for="w in wallets" :key="w.id" :value="w.id">
              {{ w.label || w.external_id }}
            </option>
          </select>
          <ChevronDown class="pointer-events-none absolute right-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
        </div>
      </div>

      <div class="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <template v-if="statsLoading">
          <div v-for="i in 4" :key="i" class="metric-card">
            <div class="skeleton h-3 w-24" />
            <div class="skeleton mt-3 h-6 w-32" />
          </div>
        </template>

        <!-- Per-wallet stats -->
        <template v-else-if="selectedWalletId && walletBalance">
          <div class="metric-card">
            <p class="text-xs text-slate-400">Available balance</p>
            <p class="mt-2 font-heading text-xl text-(--text-primary)">
              {{ fmtAmount(walletBalance.available, currency) }}
            </p>
          </div>
          <div class="metric-card metric-card--warning">
            <p class="text-xs text-slate-400">Escrowed</p>
            <p class="mt-2 font-heading text-xl text-(--text-primary)">
              {{ fmtAmount(walletBalance.escrowed, currency) }}
            </p>
          </div>
          <div class="metric-card metric-card--success">
            <p class="text-xs text-slate-400">Total balance</p>
            <p class="mt-2 font-heading text-xl text-(--text-primary)">
              {{ fmtAmount(walletBalance.total, currency) }}
            </p>
          </div>
          <div class="metric-card metric-card--info">
            <p class="text-xs text-slate-400">Currency</p>
            <p class="mt-2 font-heading text-xl text-(--text-primary)">
              {{ walletBalance.currency }}
            </p>
          </div>
        </template>

        <!-- All-wallets treasury stats -->
        <template v-else-if="!selectedWalletId">
          <div class="metric-card">
            <p class="text-xs text-slate-400">Total wallet balances</p>
            <p class="mt-2 font-heading text-xl text-(--text-primary)">
              {{ fmtAmount(displayStats.total_wallet_balances, currency) }}
            </p>
          </div>
          <div class="metric-card metric-card--warning">
            <p class="text-xs text-slate-400">Escrowed</p>
            <p class="mt-2 font-heading text-xl text-(--text-primary)">
              {{ fmtAmount(displayStats.total_escrowed, currency) }}
            </p>
          </div>
          <div class="metric-card metric-card--success">
            <p class="text-xs text-slate-400">Commissions</p>
            <p class="mt-2 font-heading text-xl text-(--text-primary)">
              {{ fmtAmount(displayStats.total_commissions, currency) }}
            </p>
          </div>
          <div class="metric-card metric-card--info">
            <p class="text-xs text-slate-400">Platform fees</p>
            <p class="mt-2 font-heading text-xl text-(--text-primary)">
              {{ fmtAmount(displayStats.total_platform_fees, currency) }}
            </p>
          </div>
        </template>

        <template v-else>
          <div class="metric-card col-span-full text-center text-sm text-slate-400">
            No balance data yet.
          </div>
        </template>
      </div>
    </section>

    <!-- Quick actions -->
    <section class="flex flex-wrap gap-2">
      <button class="btn-primary" @click="showCollect = true">
        <CreditCard class="h-4 w-4" />
        Collect
      </button>
      <button class="btn-secondary" @click="showEscrow = true">
        <ArrowRightLeft class="h-4 w-4" />
        Lock escrow
      </button>
      <button class="btn-secondary" @click="showPayout = true">
        <ArrowDownToLine class="h-4 w-4" />
        Queue payout
      </button>
    </section>

    <!-- Main grid -->
    <section class="grid gap-5 xl:grid-cols-[1.1fr_0.9fr]">
      <!-- Wallets -->
      <article class="surface-card p-5">
        <div class="flex items-center justify-between gap-3">
          <div class="flex items-center gap-2">
            <Wallet class="h-4 w-4 text-slate-400" />
            <h3 class="font-heading text-base text-(--text-primary)">Wallets</h3>
          </div>
          <NuxtLink to="/wallets" class="text-xs font-medium text-(--color-accent) hover:underline">
            View all
          </NuxtLink>
        </div>

        <div v-if="walletsLoading" class="mt-4 space-y-2">
          <div v-for="i in 3" :key="i" class="skeleton h-14 w-full rounded-lg" />
        </div>
        <div v-else-if="wallets.length" class="mt-4 space-y-2">
          <OverviewWalletRow
            v-for="wallet in wallets.slice(0, 5)"
            :key="wallet.id"
            :wallet="wallet"
          />
        </div>
        <p v-else class="mt-4 text-sm text-slate-400">No wallets yet</p>
      </article>

      <!-- Right column -->
      <div class="space-y-5">
        <!-- Pending approvals -->
        <article class="surface-card p-5">
          <div class="flex items-center justify-between gap-3">
            <div class="flex items-center gap-2">
              <ShieldCheck class="h-4 w-4 text-slate-400" />
              <h3 class="font-heading text-base text-(--text-primary)">Pending approvals</h3>
            </div>
            <NuxtLink to="/approvals" class="text-xs font-medium text-(--color-accent) hover:underline">
              View all
            </NuxtLink>
          </div>

          <div v-if="payoutsLoading" class="mt-4 space-y-2">
            <div v-for="i in 2" :key="i" class="skeleton h-14 w-full rounded-lg" />
          </div>
          <div v-else-if="approvals.length" class="mt-4 space-y-2">
            <div
              v-for="tx in approvals.slice(0, 3)"
              :key="tx.id"
              class="flex items-center justify-between gap-3 rounded-lg border border-(--border-light) bg-(--bg-secondary) p-3.5"
            >
              <div class="min-w-0">
                <p class="font-heading text-sm text-(--text-primary)">{{ tx.channel || 'Payout' }}</p>
                <p class="mt-0.5 text-xs text-slate-400">{{ tx.payd_transaction_ref }}</p>
              </div>
              <div class="flex items-center gap-3">
                <span class="font-heading text-sm text-(--text-primary)">
                  {{ tx.currency }} {{ tx.amount?.toLocaleString() }}
                </span>
                <AppStatusPill tone="warning">{{ tx.status }}</AppStatusPill>
              </div>
            </div>
          </div>
          <p v-else class="mt-4 text-sm text-slate-400">No pending approvals</p>
        </article>
      </div>
    </section>

    <!-- Recent transactions -->
    <article class="surface-card p-5">
      <div class="flex items-center justify-between gap-3">
        <div class="flex items-center gap-2">
          <ArrowUpRight class="h-4 w-4 text-slate-400" />
          <h3 class="font-heading text-base text-(--text-primary)">Recent transactions</h3>
        </div>
      </div>

      <div v-if="txLoading" class="mt-4 space-y-2">
        <div v-for="i in 4" :key="i" class="skeleton h-10 w-full rounded-lg" />
      </div>
      <div v-else-if="transactions.length" class="mt-4 overflow-x-auto">
        <table class="w-full text-left text-sm">
          <thead>
            <tr class="border-b border-(--border-light) text-xs text-slate-400">
              <th class="pb-2.5 font-medium">Type</th>
              <th class="pb-2.5 font-medium">Channel</th>
              <th class="pb-2.5 font-medium">Amount</th>
              <th class="pb-2.5 font-medium">Net</th>
              <th class="pb-2.5 font-medium">Date</th>
              <th class="pb-2.5 text-right font-medium">Status</th>
            </tr>
          </thead>
          <tbody>
            <tr
              v-for="tx in transactions"
              :key="tx.id"
              class="border-b border-(--border-light) last:border-0"
            >
              <td class="py-3 font-heading text-(--text-primary)">{{ tx.type }}</td>
              <td class="py-3 text-slate-500">{{ tx.channel || '—' }}</td>
              <td class="py-3 font-heading text-(--text-primary)">
                {{ tx.currency }} {{ tx.amount?.toLocaleString() }}
              </td>
              <td class="py-3 text-slate-500">
                {{ tx.net_amount != null ? `${tx.currency} ${tx.net_amount.toLocaleString()}` : '—' }}
              </td>
              <td class="py-3 text-slate-400">{{ new Date(tx.created_at).toLocaleString() }}</td>
              <td class="py-3 text-right">
                <AppStatusPill :tone="statusTone(tx.status)">{{ tx.status }}</AppStatusPill>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
      <p v-else class="mt-4 text-sm text-slate-400">No transactions yet</p>
    </article>

    <!-- Slide-overs -->
    <AppSlideOver v-model:open="showCollect" title="Collect payment">
      <FormsCollectPaymentForm :wallets="wallets" @success="onCollectSuccess" />
    </AppSlideOver>

    <AppSlideOver v-model:open="showPayout" title="Queue payout">
      <FormsPayoutForm :wallets="wallets" @success="onPayoutSuccess" />
    </AppSlideOver>

    <AppSlideOver v-model:open="showEscrow" title="Create escrow hold">
      <FormsCreateEscrowForm :wallets="wallets" @success="onEscrowSuccess" />
    </AppSlideOver>
  </div>
</template>
