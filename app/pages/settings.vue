<script setup lang="ts">
import { Save, RefreshCw } from "lucide-vue-next";

definePageMeta({
  title: "Settings",
});

const toast = useToast();
const { data: settings, isLoading } = useSettings();
const updateSettings = useUpdateSettings();
const initialize = useInitialize();

const initForm = reactive({
  payd_account_username: "",
  payd_api_username: "",
  payd_api_password: "",
});

const form = reactive({
  commission_type: "percentage" as "percentage" | "flat" | "percentage_plus_flat",
  commission_percentage: 0.05,
  commission_flat: 0,
  commission_basis: "net_after_all" as "net_after_all" | "net_of_settled",
  payout_fee_bearer: "wallet_user" as "wallet_user" | "integrator",
  integrator_payout_fee_percentage: 0.02,
  integrator_payout_fee_flat: 0,
  payout_approval_required: false,
  payout_auto_approve_below: 100000,
  default_escrow_release_hours: 48,
});

const isInitialized = computed(() => Boolean(settings.value?.is_initialized));

// Sync form when settings load
watch(settings, (s) => {
  if (!s) return;
  form.commission_type = s.commission_type as typeof form.commission_type;
  form.commission_percentage = s.commission_percentage ?? 0.05;
  form.commission_flat = s.commission_flat ?? 0;
  form.commission_basis = s.commission_basis as typeof form.commission_basis;
  form.payout_fee_bearer = s.payout_fee_bearer as typeof form.payout_fee_bearer;
  form.integrator_payout_fee_percentage = s.integrator_payout_fee_percentage ?? 0.02;
  form.integrator_payout_fee_flat = s.integrator_payout_fee_flat ?? 0;
  form.payout_approval_required = s.payout_approval_required;
  form.payout_auto_approve_below = s.payout_auto_approve_below ?? 100000;
  form.default_escrow_release_hours = s.default_escrow_release_hours ?? 48;
}, { immediate: true });

async function handleInit() {
  if (!initForm.payd_account_username) {
    toast.error("Payd account username is required");
    return;
  }
  if (!initForm.payd_api_username || !initForm.payd_api_password) {
    toast.error("Payd API username and password are required");
    return;
  }
  try {
    await initialize.mutateAsync({
      payd_account_username: initForm.payd_account_username,
      payd_api_username: initForm.payd_api_username,
      payd_api_password: initForm.payd_api_password,
    });
    toast.success("Account initialized");
  } catch (e: any) {
    toast.error(e?.response?.data?.statusMessage || "Initialization failed");
  }
}

async function handleSave() {
  try {
    await updateSettings.mutateAsync(form);
    toast.success("Settings saved");
  } catch (e: any) {
    toast.error(e?.response?.data?.statusMessage || "Failed to save settings");
  }
}
</script>

<template>
  <div class="page-shell space-y-5">
    <AppPageHeader title="Settings" />

    <div v-if="isLoading" class="space-y-3">
      <div v-for="i in 4" :key="i" class="skeleton h-16 w-full rounded-xl" />
    </div>

    <template v-else>
      <!-- Init section (show if no home_currency yet) -->
      <article v-if="!isInitialized" class="surface-card p-5">
        <h3 class="font-heading text-base text-(--text-primary)">Initialize account</h3>
        <p class="mt-1 text-sm text-slate-400">Connect your Payd account to get started</p>

        <form class="mt-4 flex items-end gap-3" @submit.prevent="handleInit">
          <div class="flex-1">
            <label class="mb-1.5 block text-xs font-medium text-slate-500">Payd API username</label>
            <input
              v-model="initForm.payd_api_username"
              type="text"
              placeholder="your_payd_api_username"
              class="w-full rounded-lg border border-(--border-light) bg-(--bg-input) px-3 py-2.5 text-sm text-(--text-primary) outline-none focus:border-accent"
            />
          </div>
          <div class="flex-1">
            <label class="mb-1.5 block text-xs font-medium text-slate-500">Payd API password</label>
            <input
              v-model="initForm.payd_api_password"
              type="password"
              placeholder="••••••••"
              class="w-full rounded-lg border border-(--border-light) bg-(--bg-input) px-3 py-2.5 text-sm text-(--text-primary) outline-none focus:border-accent"
            />
          </div>
          <div class="flex-1">
            <label class="mb-1.5 block text-xs font-medium text-slate-500">Payd account username</label>
            <input
              v-model="initForm.payd_account_username"
              type="text"
              placeholder="your_payd_username"
              class="w-full rounded-lg border border-(--border-light) bg-(--bg-input) px-3 py-2.5 text-sm text-(--text-primary) outline-none focus:border-accent"
            />
          </div>
          <button
            type="submit"
            :disabled="initialize.isPending.value"
            class="btn-primary"
            :class="{ 'opacity-60': initialize.isPending.value }"
          >
            <RefreshCw v-if="initialize.isPending.value" class="h-4 w-4 animate-spin" />
            Initialize
          </button>
        </form>
      </article>

      <!-- Read-only info -->
      <article v-if="isInitialized" class="surface-card p-5">
        <h3 class="font-heading text-base text-(--text-primary)">Account info</h3>
        <div class="mt-4 grid gap-2 sm:grid-cols-3">
          <div class="rounded-lg border border-(--border-light) bg-(--bg-secondary) px-4 py-2.5">
            <span class="text-xs text-slate-400">Currency</span>
            <p class="mt-0.5 font-heading text-sm text-(--text-primary)">{{ settings.home_currency }}</p>
          </div>
          <div class="rounded-lg border border-(--border-light) bg-(--bg-secondary) px-4 py-2.5">
            <span class="text-xs text-slate-400">Platform fee</span>
            <p class="mt-0.5 font-heading text-sm text-(--text-primary)">{{ (settings.platform_fee_percentage * 100).toFixed(1) }}%</p>
          </div>
          <div class="rounded-lg border border-(--border-light) bg-(--bg-secondary) px-4 py-2.5">
            <span class="text-xs text-slate-400">Payouts</span>
            <p class="mt-0.5 font-heading text-sm text-(--text-primary)">
              {{ settings.payouts_blocked ? 'Blocked' : 'Active' }}
            </p>
          </div>
        </div>
      </article>

      <!-- Editable settings -->
      <article v-if="isInitialized" class="surface-card p-5">
        <h3 class="font-heading text-base text-(--text-primary)">Commission & fees</h3>

        <form class="mt-4 space-y-4" @submit.prevent="handleSave">
          <div class="grid gap-4 sm:grid-cols-2">
            <div>
              <label class="mb-1.5 block text-xs font-medium text-slate-500">Commission type</label>
              <select v-model="form.commission_type" class="w-full rounded-lg border border-(--border-light) bg-(--bg-input) px-3 py-2.5 text-sm text-(--text-primary) outline-none focus:border-accent">
                <option value="percentage">Percentage</option>
                <option value="flat">Flat</option>
                <option value="percentage_plus_flat">Percentage + Flat</option>
              </select>
            </div>
            <div>
              <label class="mb-1.5 block text-xs font-medium text-slate-500">Commission basis</label>
              <select v-model="form.commission_basis" class="w-full rounded-lg border border-(--border-light) bg-(--bg-input) px-3 py-2.5 text-sm text-(--text-primary) outline-none focus:border-accent">
                <option value="net_after_all">Net after all fees</option>
                <option value="net_of_settled">Net of settled</option>
              </select>
            </div>
            <div>
              <label class="mb-1.5 block text-xs font-medium text-slate-500">Commission percentage</label>
              <input v-model.number="form.commission_percentage" type="number" min="0" max="1" step="0.01" class="w-full rounded-lg border border-(--border-light) bg-(--bg-input) px-3 py-2.5 text-sm text-(--text-primary) outline-none focus:border-accent" />
            </div>
            <div>
              <label class="mb-1.5 block text-xs font-medium text-slate-500">Commission flat</label>
              <input v-model.number="form.commission_flat" type="number" min="0" step="1" class="w-full rounded-lg border border-(--border-light) bg-(--bg-input) px-3 py-2.5 text-sm text-(--text-primary) outline-none focus:border-accent" />
            </div>
          </div>

          <div class="grid gap-4 sm:grid-cols-2">
            <div>
              <label class="mb-1.5 block text-xs font-medium text-slate-500">Payout fee bearer</label>
              <select v-model="form.payout_fee_bearer" class="w-full rounded-lg border border-(--border-light) bg-(--bg-input) px-3 py-2.5 text-sm text-(--text-primary) outline-none focus:border-accent">
                <option value="wallet_user">Wallet user</option>
                <option value="integrator">Integrator</option>
              </select>
            </div>
            <div>
              <label class="mb-1.5 block text-xs font-medium text-slate-500">Default escrow release (hours)</label>
              <input v-model.number="form.default_escrow_release_hours" type="number" min="1" class="w-full rounded-lg border border-(--border-light) bg-(--bg-input) px-3 py-2.5 text-sm text-(--text-primary) outline-none focus:border-accent" />
            </div>
          </div>

          <label class="flex items-center gap-2.5">
            <input v-model="form.payout_approval_required" type="checkbox" class="h-4 w-4 rounded border-(--border-light) accent-accent" />
            <span class="text-sm text-(--text-primary)">Require approval for payouts</span>
          </label>

          <div v-if="form.payout_approval_required">
            <label class="mb-1.5 block text-xs font-medium text-slate-500">Auto-approve below</label>
            <input v-model.number="form.payout_auto_approve_below" type="number" min="0" class="w-full max-w-xs rounded-lg border border-(--border-light) bg-(--bg-input) px-3 py-2.5 text-sm text-(--text-primary) outline-none focus:border-accent" />
          </div>

          <button
            type="submit"
            :disabled="updateSettings.isPending.value"
            class="btn-primary"
            :class="{ 'opacity-60': updateSettings.isPending.value }"
          >
            <Save class="h-4 w-4" />
            {{ updateSettings.isPending.value ? 'Saving...' : 'Save settings' }}
          </button>
        </form>
      </article>
    </template>
  </div>
</template>
