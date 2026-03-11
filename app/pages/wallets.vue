<script setup lang="ts">
import { Plus, Pencil, Power, PowerOff, Check, X as XIcon, Copy } from "lucide-vue-next";
import type { WalletResponse } from "~/types/api";

definePageMeta({
  title: "Wallets",
});

const toast = useToast();
const { data: walletList, isLoading } = useWalletList();
const wallets = computed(() => walletList.value?.wallets ?? []);

const showCreate = ref(false);
const showDetail = ref(false);
const selectedWallet = ref<WalletResponse | null>(null);
const selectedWalletId = computed(() => selectedWallet.value?.id ?? "");

const { data: balance, isLoading: balanceLoading } = useWalletBalance(selectedWalletId);

function openDetail(wallet: WalletResponse) {
  selectedWallet.value = wallet;
  showDetail.value = true;
}

function onCreateSuccess() {
  showCreate.value = false;
  toast.success("Wallet created");
}

// Edit label
const editing = ref(false);
const editLabel = ref("");
const editError = ref("");
const updateWallet = useUpdateWallet();

function startEdit() {
  editLabel.value = selectedWallet.value?.label ?? "";
  editError.value = "";
  editing.value = true;
}

function cancelEdit() {
  editing.value = false;
  editError.value = "";
}

async function saveLabel() {
  if (!selectedWallet.value) return;
  editError.value = "";
  try {
    const updated = await updateWallet.mutateAsync({
      id: selectedWallet.value.id,
      payload: { label: editLabel.value || undefined },
    });
    selectedWallet.value = { ...selectedWallet.value, label: updated.label };
    editing.value = false;
    toast.success("Wallet updated");
  } catch (e: any) {
    editError.value = e?.response?.data?.statusMessage || "Failed to update";
  }
}

// Deactivate / Reactivate
const actionError = ref("");
const deactivateWallet = useDeactivateWallet();
const reactivateWallet = useReactivateWallet();
const confirmDeactivate = ref(false);

async function handleDeactivate() {
  if (!selectedWallet.value) return;
  actionError.value = "";
  try {
    await deactivateWallet.mutateAsync(selectedWallet.value.id);
    selectedWallet.value = { ...selectedWallet.value, is_active: false };
    confirmDeactivate.value = false;
    toast.success("Wallet deactivated");
  } catch (e: any) {
    actionError.value =
      e?.response?.data?.statusMessage || "Cannot deactivate — wallet may have pending transactions, escrows, or a non-zero balance";
  }
}

async function handleReactivate() {
  if (!selectedWallet.value) return;
  actionError.value = "";
  try {
    await reactivateWallet.mutateAsync(selectedWallet.value.id);
    selectedWallet.value = { ...selectedWallet.value, is_active: true };
    toast.success("Wallet reactivated");
  } catch (e: any) {
    actionError.value = e?.response?.data?.statusMessage || "Failed to reactivate";
  }
}

function resetDetailState() {
  if (!showDetail.value) {
    editing.value = false;
    editError.value = "";
    actionError.value = "";
    confirmDeactivate.value = false;
  }
}

watch(showDetail, resetDetailState);

function copyId(id: string) {
  navigator.clipboard.writeText(id);
  toast.info("Copied to clipboard");
}

function fmtDate(iso: string) {
  return new Date(iso).toLocaleDateString(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}
</script>

<template>
  <div class="page-shell space-y-5">
    <AppPageHeader title="Wallets">
      <button class="btn-primary" @click="showCreate = true">
        <Plus class="h-4 w-4" />
        Create wallet
      </button>
    </AppPageHeader>

    <div v-if="isLoading" class="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
      <div v-for="i in 3" :key="i" class="skeleton h-32 rounded-xl" />
    </div>

    <section v-else-if="wallets.length" class="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
      <WalletCard
        v-for="wallet in wallets"
        :key="wallet.id"
        :wallet="wallet"
        @click="openDetail(wallet)"
      />
    </section>

    <div v-else class="surface-card p-8 text-center text-sm text-slate-400">
      No wallets yet. Create one to get started.
    </div>

    <!-- Create wallet -->
    <AppSlideOver v-model:open="showCreate" title="Create wallet">
      <FormsCreateWalletForm @success="onCreateSuccess" />
    </AppSlideOver>

    <!-- Wallet detail -->
    <AppSlideOver v-model:open="showDetail" title="Wallet details">
      <template v-if="selectedWallet">
        <div class="space-y-6">
          <!-- Header: name + status -->
          <div>
            <div class="flex items-start justify-between gap-3">
              <div v-if="!editing" class="min-w-0">
                <h3 class="font-heading text-lg text-(--text-primary)">
                  {{ selectedWallet.label || selectedWallet.external_id }}
                </h3>
                <button
                  class="mt-1 inline-flex items-center gap-1 text-xs text-(--color-accent) hover:underline"
                  @click="startEdit"
                >
                  <Pencil class="h-3 w-3" />
                  Edit label
                </button>
              </div>
              <div v-else class="min-w-0 flex-1">
                <div v-if="editError" class="alert-error mb-2 text-xs">{{ editError }}</div>
                <div class="flex items-center gap-2">
                  <input
                    v-model="editLabel"
                    type="text"
                    placeholder="Wallet label"
                    class="form-input flex-1 text-sm"
                    @keyup.enter="saveLabel"
                    @keyup.escape="cancelEdit"
                  />
                  <button
                    class="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-(--color-accent) text-white transition-opacity hover:opacity-90"
                    :disabled="updateWallet.isPending.value"
                    @click="saveLabel"
                  >
                    <Check class="h-4 w-4" />
                  </button>
                  <button
                    class="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-(--border-light) text-slate-400 transition-colors hover:text-(--text-primary)"
                    @click="cancelEdit"
                  >
                    <XIcon class="h-4 w-4" />
                  </button>
                </div>
              </div>
              <AppStatusPill :tone="selectedWallet.is_active ? 'success' : 'neutral'" class="shrink-0">
                {{ selectedWallet.is_active ? 'Active' : 'Inactive' }}
              </AppStatusPill>
            </div>
          </div>

          <!-- Balance -->
          <div v-if="balanceLoading" class="grid grid-cols-3 gap-3">
            <div v-for="i in 3" :key="i" class="inner-tile text-center">
              <div class="skeleton mx-auto h-3 w-12" />
              <div class="skeleton mx-auto mt-2 h-4 w-16" />
            </div>
          </div>
          <div v-else-if="balance" class="grid grid-cols-3 gap-3">
            <div class="inner-tile text-center">
              <p class="text-xs text-slate-400">Available</p>
              <p class="mt-1 font-heading text-sm text-(--text-primary)">
                {{ balance.currency }} {{ balance.available.toLocaleString(undefined, { minimumFractionDigits: 2 }) }}
              </p>
            </div>
            <div class="inner-tile text-center">
              <p class="text-xs text-slate-400">Escrowed</p>
              <p class="mt-1 font-heading text-sm text-(--text-primary)">
                {{ balance.currency }} {{ balance.escrowed.toLocaleString(undefined, { minimumFractionDigits: 2 }) }}
              </p>
            </div>
            <div class="inner-tile text-center">
              <p class="text-xs text-slate-400">Total</p>
              <p class="mt-1 font-heading text-sm text-(--text-primary)">
                {{ balance.currency }} {{ balance.total.toLocaleString(undefined, { minimumFractionDigits: 2 }) }}
              </p>
            </div>
          </div>

          <!-- Info -->
          <div class="space-y-3">
            <div class="summary-tile">
              <span class="summary-label">Wallet ID</span>
              <span class="summary-value flex items-center gap-2">
                <span class="truncate">{{ selectedWallet.id }}</span>
                <button class="shrink-0 text-slate-400 hover:text-(--text-primary)" @click="copyId(selectedWallet.id)">
                  <Copy class="h-3.5 w-3.5" />
                </button>
              </span>
            </div>
            <div class="summary-tile">
              <span class="summary-label">External ID</span>
              <span class="summary-value">{{ selectedWallet.external_id }}</span>
            </div>
            <div class="summary-tile">
              <span class="summary-label">Currency</span>
              <span class="summary-value">{{ selectedWallet.currency }}</span>
            </div>
            <div class="summary-tile">
              <span class="summary-label">Created</span>
              <span class="summary-value">{{ fmtDate(selectedWallet.created_at) }}</span>
            </div>
          </div>

          <!-- Actions -->
          <div class="border-t border-(--border-light) pt-5">
            <div v-if="actionError" class="alert-error mb-3 text-xs">{{ actionError }}</div>

            <template v-if="selectedWallet.is_active">
              <div v-if="!confirmDeactivate">
                <button
                  class="btn-danger w-full"
                  @click="confirmDeactivate = true"
                >
                  <PowerOff class="h-4 w-4" />
                  Deactivate wallet
                </button>
                <p class="mt-2 text-center text-xs text-slate-400">
                  Requires zero balance, no pending transactions, and no active escrows.
                </p>
              </div>
              <div v-else class="space-y-2">
                <p class="text-sm text-(--text-primary)">
                  Are you sure you want to deactivate <strong>{{ selectedWallet.label || selectedWallet.external_id }}</strong>?
                </p>
                <div class="flex gap-2">
                  <button
                    class="btn-danger flex-1"
                    :disabled="deactivateWallet.isPending.value"
                    :class="{ 'opacity-60': deactivateWallet.isPending.value }"
                    @click="handleDeactivate"
                  >
                    {{ deactivateWallet.isPending.value ? 'Deactivating...' : 'Confirm deactivate' }}
                  </button>
                  <button
                    class="btn-secondary flex-1"
                    @click="confirmDeactivate = false; actionError = ''"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            </template>
            <template v-else>
              <button
                class="btn-primary w-full"
                :disabled="reactivateWallet.isPending.value"
                :class="{ 'opacity-60': reactivateWallet.isPending.value }"
                @click="handleReactivate"
              >
                <Power class="h-4 w-4" />
                {{ reactivateWallet.isPending.value ? 'Reactivating...' : 'Reactivate wallet' }}
              </button>
            </template>
          </div>
        </div>
      </template>
    </AppSlideOver>
  </div>
</template>
