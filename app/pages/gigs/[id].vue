<script setup lang="ts">
import { ArrowLeft, ArrowDownToLine, ArrowRightLeft, CreditCard, Pencil, Plus, Trash2 } from "lucide-vue-next";

definePageMeta({
  title: "Gig Detail",
});

const route = useRoute();
const toast = useToast();
const gigId = computed(() => String(route.params.id));
const { data: gig, isLoading } = useGig(gigId);

// Wallet list for forms
const { data: walletList } = useWalletList();
const wallets = computed(() => walletList.value?.wallets ?? []);

// Talent list for edit form
const { data: talents } = useUserList(ref("talent"));

// Slide-overs
const showCollect = ref(false);
const showEscrow = ref(false);
const showPayout = ref(false);
const showAddMilestone = ref(false);
const showEdit = ref(false);

// Edit gig
const updateGig = useUpdateGig();
const editForm = reactive({
  title: "",
  description: "",
  budget: "",
  category: "",
  talent_id: "",
  payout_rail: "",
  due_at: "",
  status: "",
});

function openEdit() {
  if (!gig.value) return;
  editForm.title = gig.value.title || "";
  editForm.description = gig.value.description || "";
  editForm.budget = gig.value.budget?.toString() || "";
  editForm.category = gig.value.category || "";
  editForm.talent_id = gig.value.talentId || "";
  editForm.payout_rail = gig.value.payoutRail || "";
  editForm.due_at = gig.value.dueAt ? gig.value.dueAt.split("T")[0] : "";
  editForm.status = gig.value.status || "";
  showEdit.value = true;
}

async function submitEdit() {
  const payload: Record<string, any> = {};
  if (editForm.title) payload.title = editForm.title;
  if (editForm.description !== undefined) payload.description = editForm.description;
  if (editForm.budget) payload.budget = parseFloat(editForm.budget);
  if (editForm.category !== undefined) payload.category = editForm.category;
  if (editForm.talent_id !== undefined) payload.talent_id = editForm.talent_id || null;
  if (editForm.payout_rail) payload.payout_rail = editForm.payout_rail;
  if (editForm.due_at) payload.due_at = editForm.due_at;
  if (editForm.status) payload.status = editForm.status;

  try {
    await updateGig.mutateAsync({ id: gigId.value, payload });
    showEdit.value = false;
    toast.success("Gig updated");
  } catch (e: any) {
    toast.error(e?.response?.data?.statusMessage || "Failed to update gig");
  }
}

// Add milestone
const addMilestone = useAddMilestone();
const milestoneForm = reactive({ name: "", amount: "", due_at: "" });

// Edit milestone
const showEditMilestone = ref(false);
const updateMilestone = useUpdateMilestone();
const editMilestoneId = ref("");
const editMilestoneForm = reactive({ name: "", amount: "", due_at: "" });

function openEditMilestone(m: any) {
  editMilestoneId.value = m.id;
  editMilestoneForm.name = m.name || "";
  editMilestoneForm.amount = m.amount?.toString() || "";
  editMilestoneForm.due_at = m.dueAt ? m.dueAt.split("T")[0] : "";
  showEditMilestone.value = true;
}

async function submitEditMilestone() {
  if (!editMilestoneForm.name || !editMilestoneForm.amount) {
    toast.error("Name and amount are required");
    return;
  }
  try {
    await updateMilestone.mutateAsync({
      gigId: gigId.value,
      milestoneId: editMilestoneId.value,
      payload: {
        name: editMilestoneForm.name,
        amount: parseFloat(editMilestoneForm.amount),
        due_at: editMilestoneForm.due_at || null,
      },
    });
    showEditMilestone.value = false;
    toast.success("Milestone updated");
  } catch (e: any) {
    toast.error(e?.response?.data?.statusMessage || "Failed to update milestone");
  }
}

// Delete milestone
const deleteMilestone = useDeleteMilestone();
const pendingDeleteMilestone = ref<any>(null);

async function confirmDeleteMilestone() {
  if (!pendingDeleteMilestone.value) return;
  try {
    await deleteMilestone.mutateAsync({
      gigId: gigId.value,
      milestoneId: pendingDeleteMilestone.value.id,
    });
    pendingDeleteMilestone.value = null;
    toast.success("Milestone deleted");
  } catch (e: any) {
    toast.error(e?.response?.data?.statusMessage || "Failed to delete milestone");
  }
}

async function submitMilestone() {
  if (!milestoneForm.name || !milestoneForm.amount) {
    toast.error("Name and amount are required");
    return;
  }
  try {
    await addMilestone.mutateAsync({
      gigId: gigId.value,
      payload: {
        name: milestoneForm.name,
        amount: parseFloat(milestoneForm.amount),
        due_at: milestoneForm.due_at || undefined,
      },
    });
    showAddMilestone.value = false;
    milestoneForm.name = "";
    milestoneForm.amount = "";
    milestoneForm.due_at = "";
    toast.success("Milestone added");
  } catch (e: any) {
    toast.error(e?.response?.data?.statusMessage || "Failed to add milestone");
  }
}

function onCollectSuccess({ checkoutUrl }: { checkoutUrl?: string | null }) {
  showCollect.value = false;
  if (checkoutUrl) {
    window.open(checkoutUrl, "_blank");
    toast.info("Checkout page opened in new tab");
  } else {
    toast.success("STK push sent");
  }
}

function onEscrowSuccess() {
  showEscrow.value = false;
  toast.success("Escrow hold created");
}

function onPayoutSuccess({ requiresApproval }: { requiresApproval: boolean }) {
  showPayout.value = false;
  toast.info(requiresApproval ? "Payout queued for approval" : "Payout initiated");
}

function fmtCurrency(amount: number | undefined, currency?: string) {
  if (amount === undefined) return "—";
  return `${currency || "KES"} ${amount.toLocaleString()}`;
}

function milestoneStatusTone(status: string) {
  const map: Record<string, "success" | "warning" | "info" | "neutral"> = {
    pending: "neutral",
    funded: "info",
    escrowed: "warning",
    released: "info",
    paid: "success",
  };
  return map[status] ?? "neutral";
}

function txStatusTone(status: string) {
  const map: Record<string, "success" | "warning" | "info" | "neutral"> = {
    completed: "success",
    processing: "info",
    pending: "neutral",
    failed: "warning",
    requires_approval: "warning",
    cancelled: "neutral",
  };
  return map[status] ?? "neutral";
}
</script>

<template>
  <div class="page-shell space-y-5">
    <template v-if="isLoading">
      <div class="skeleton h-10 w-64 rounded-lg" />
      <div class="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <div v-for="i in 4" :key="i" class="skeleton h-20 rounded-xl" />
      </div>
    </template>

    <template v-else-if="gig">
      <!-- Header -->
      <div class="flex items-center justify-between gap-4">
        <div class="flex items-center gap-3">
          <NuxtLink to="/gigs" class="icon-button !h-8 !w-8">
            <ArrowLeft class="h-3.5 w-3.5" />
          </NuxtLink>
          <div>
            <div class="flex items-center gap-2">
              <h2 class="font-heading text-xl text-(--text-primary)">{{ gig.title }}</h2>
              <button class="icon-button !h-7 !w-7" title="Edit gig" @click="openEdit">
                <Pencil class="h-3 w-3" />
              </button>
            </div>
            <p class="text-sm text-slate-400">{{ gig.client }} · {{ gig.talent }} · {{ gig.category || 'Uncategorized' }}</p>
          </div>
        </div>
        <div class="flex gap-2">
          <button class="btn-secondary" @click="showCollect = true">
            <CreditCard class="h-4 w-4" />
            Collect
          </button>
          <button class="btn-secondary" @click="showEscrow = true">
            <ArrowRightLeft class="h-4 w-4" />
            Escrow
          </button>
          <button class="btn-primary" @click="showPayout = true">
            <ArrowDownToLine class="h-4 w-4" />
            Payout
          </button>
        </div>
      </div>

      <!-- Stat cards -->
      <section class="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <div class="metric-card">
          <p class="text-xs text-slate-400">Budget</p>
          <p class="mt-2 font-heading text-xl text-(--text-primary)">{{ fmtCurrency(gig.budget, gig.currency) }}</p>
        </div>
        <div class="metric-card metric-card--success">
          <p class="text-xs text-slate-400">Funded</p>
          <p class="mt-2 font-heading text-xl text-(--text-primary)">{{ fmtCurrency(gig.fundedAmount, gig.currency) }}</p>
        </div>
        <div class="metric-card metric-card--warning">
          <p class="text-xs text-slate-400">Escrowed</p>
          <p class="mt-2 font-heading text-xl text-(--text-primary)">{{ fmtCurrency(gig.escrowedAmount, gig.currency) }}</p>
        </div>
        <div class="metric-card metric-card--info">
          <p class="text-xs text-slate-400">Released</p>
          <p class="mt-2 font-heading text-xl text-(--text-primary)">{{ fmtCurrency(gig.releasedAmount, gig.currency) }}</p>
        </div>
      </section>

      <!-- Content grid -->
      <section class="grid gap-5 xl:grid-cols-[1.15fr_0.85fr]">
        <!-- Milestones -->
        <article class="surface-card overflow-hidden">
          <div class="flex items-center justify-between border-b border-(--border-light) px-5 py-3.5">
            <h3 class="font-heading text-base text-(--text-primary)">Milestones</h3>
            <button
              class="text-xs font-medium text-accent hover:underline"
              @click="showAddMilestone = true"
            >
              <Plus class="mr-1 inline h-3 w-3" />
              Add
            </button>
          </div>

          <div v-if="gig.milestones?.length">
            <table class="w-full text-left text-sm">
              <thead>
                <tr class="border-b border-(--border-light) bg-(--bg-secondary)">
                  <th class="px-5 py-2.5 text-xs font-medium text-slate-400">Name</th>
                  <th class="px-5 py-2.5 text-xs font-medium text-slate-400">Amount</th>
                  <th class="px-5 py-2.5 text-xs font-medium text-slate-400">Due</th>
                  <th class="px-5 py-2.5 text-xs font-medium text-slate-400">Status</th>
                  <th class="px-5 py-2.5 text-right text-xs font-medium text-slate-400">Actions</th>
                </tr>
              </thead>
              <tbody>
                <tr
                  v-for="m in gig.milestones"
                  :key="m.id"
                  class="border-b border-(--border-light) last:border-0"
                >
                  <td class="px-5 py-3 font-heading text-(--text-primary)">{{ m.name }}</td>
                  <td class="px-5 py-3 font-heading text-(--text-primary)">{{ fmtCurrency(m.amount, gig.currency) }}</td>
                  <td class="px-5 py-3 text-slate-400">{{ m.dueAt ? new Date(m.dueAt).toLocaleDateString() : '—' }}</td>
                  <td class="px-5 py-3">
                    <AppStatusPill :tone="milestoneStatusTone(m.status)">{{ m.status }}</AppStatusPill>
                  </td>
                  <td class="px-5 py-3 text-right">
                    <div class="flex items-center justify-end gap-1">
                      <button
                        class="icon-button !h-7 !w-7"
                        title="Edit milestone"
                        @click="openEditMilestone(m)"
                      >
                        <Pencil class="h-3 w-3" />
                      </button>
                      <button
                        v-if="m.status === 'pending'"
                        class="icon-button !h-7 !w-7 text-red-400 hover:text-red-500"
                        title="Delete milestone"
                        @click="pendingDeleteMilestone = m"
                      >
                        <Trash2 class="h-3 w-3" />
                      </button>
                    </div>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
          <div v-else class="px-5 py-8 text-center text-sm text-slate-400">
            No milestones yet
          </div>
        </article>

        <!-- Right column -->
        <div class="space-y-5">
          <!-- Allocation -->
          <article class="surface-card p-5">
            <h3 class="font-heading text-base text-(--text-primary)">Allocation</h3>
            <div class="mt-4 grid gap-2">
              <div class="flex items-center justify-between rounded-lg border border-(--border-light) bg-(--bg-secondary) px-4 py-2.5">
                <span class="text-xs text-slate-400">Budget</span>
                <span class="font-heading text-sm text-(--text-primary)">{{ fmtCurrency(gig.budget, gig.currency) }}</span>
              </div>
              <div class="flex items-center justify-between rounded-lg border border-(--border-light) bg-(--bg-secondary) px-4 py-2.5">
                <span class="text-xs text-slate-400">Funded</span>
                <span class="font-heading text-sm text-(--text-primary)">{{ fmtCurrency(gig.fundedAmount, gig.currency) }}</span>
              </div>
              <div class="flex items-center justify-between rounded-lg border border-(--border-light) bg-(--bg-secondary) px-4 py-2.5">
                <span class="text-xs text-slate-400">Escrowed</span>
                <span class="font-heading text-sm text-(--text-primary)">{{ fmtCurrency(gig.escrowedAmount, gig.currency) }}</span>
              </div>
              <div class="flex items-center justify-between rounded-lg border border-(--border-light) bg-(--bg-secondary) px-4 py-2.5">
                <span class="text-xs text-slate-400">Released</span>
                <span class="font-heading text-sm text-(--text-primary)">{{ fmtCurrency(gig.releasedAmount, gig.currency) }}</span>
              </div>
              <div class="flex items-center justify-between rounded-lg border border-(--border-light) bg-(--bg-secondary) px-4 py-2.5">
                <span class="text-xs text-slate-400">Payout rail</span>
                <span class="font-heading text-sm text-(--text-primary)">{{ gig.payoutRail || '—' }}</span>
              </div>
            </div>
          </article>

          <!-- Activity -->
          <article class="surface-card overflow-hidden">
            <div class="border-b border-(--border-light) px-5 py-3.5">
              <h3 class="font-heading text-base text-(--text-primary)">Activity</h3>
            </div>
            <div v-if="gig.transactions?.length" class="divide-y divide-(--border-light)">
              <div
                v-for="tx in gig.transactions"
                :key="tx.id"
                class="flex items-center justify-between gap-3 px-5 py-3"
              >
                <div class="min-w-0">
                  <p class="font-heading text-sm text-(--text-primary)">{{ tx.type }}</p>
                  <p class="text-xs text-slate-400">{{ new Date(tx.createdAt).toLocaleString() }}</p>
                </div>
                <div class="flex items-center gap-3">
                  <span class="font-heading text-sm text-(--text-primary)">
                    {{ fmtCurrency(tx.amount, tx.currency) }}
                  </span>
                  <AppStatusPill :tone="txStatusTone(tx.status)">{{ tx.status }}</AppStatusPill>
                </div>
              </div>
            </div>
            <div v-else class="px-5 py-6 text-center text-sm text-slate-400">
              No activity yet
            </div>
          </article>
        </div>
      </section>

      <!-- Slide-overs -->
      <AppSlideOver v-model:open="showCollect" title="Collect payment">
        <FormsCollectPaymentForm :wallets="wallets" @success="onCollectSuccess" />
      </AppSlideOver>

      <AppSlideOver v-model:open="showEscrow" title="Create escrow hold">
        <FormsCreateEscrowForm :wallets="wallets" @success="onEscrowSuccess" />
      </AppSlideOver>

      <AppSlideOver v-model:open="showPayout" title="Payout">
        <FormsPayoutForm :gig="gig" :wallets="wallets" @success="onPayoutSuccess" />
      </AppSlideOver>

      <AppSlideOver v-model:open="showEdit" title="Edit gig">
        <form class="space-y-4" @submit.prevent="submitEdit">
          <div>
            <label class="mb-1.5 block text-xs font-medium text-slate-500">Title</label>
            <input
              v-model="editForm.title"
              type="text"
              class="w-full rounded-lg border border-(--border-light) bg-(--bg-input) px-3 py-2.5 text-sm text-(--text-primary) outline-none focus:border-accent"
            />
          </div>
          <div>
            <label class="mb-1.5 block text-xs font-medium text-slate-500">Description</label>
            <textarea
              v-model="editForm.description"
              rows="2"
              class="w-full resize-none rounded-lg border border-(--border-light) bg-(--bg-input) px-3 py-2.5 text-sm text-(--text-primary) outline-none focus:border-accent"
            />
          </div>
          <div class="grid gap-4 sm:grid-cols-2">
            <div>
              <label class="mb-1.5 block text-xs font-medium text-slate-500">Budget</label>
              <input
                v-model="editForm.budget"
                type="number"
                min="1"
                step="0.01"
                class="w-full rounded-lg border border-(--border-light) bg-(--bg-input) px-3 py-2.5 text-sm text-(--text-primary) outline-none focus:border-accent"
              />
            </div>
            <div>
              <label class="mb-1.5 block text-xs font-medium text-slate-500">Category</label>
              <input
                v-model="editForm.category"
                type="text"
                class="w-full rounded-lg border border-(--border-light) bg-(--bg-input) px-3 py-2.5 text-sm text-(--text-primary) outline-none focus:border-accent"
              />
            </div>
          </div>
          <div class="grid gap-4 sm:grid-cols-2">
            <div>
              <label class="mb-1.5 block text-xs font-medium text-slate-500">Talent</label>
              <select
                v-model="editForm.talent_id"
                class="w-full rounded-lg border border-(--border-light) bg-(--bg-input) px-3 py-2.5 text-sm text-(--text-primary) outline-none focus:border-accent"
              >
                <option value="">Unassigned</option>
                <option v-for="t in talents" :key="t.id" :value="t.id">{{ t.name }}</option>
              </select>
            </div>
            <div>
              <label class="mb-1.5 block text-xs font-medium text-slate-500">Status</label>
              <select
                v-model="editForm.status"
                class="w-full rounded-lg border border-(--border-light) bg-(--bg-input) px-3 py-2.5 text-sm text-(--text-primary) outline-none focus:border-accent"
              >
                <option value="draft">Draft</option>
                <option value="open">Open</option>
                <option value="funded">Funded</option>
                <option value="in_progress">In Progress</option>
                <option value="completed">Completed</option>
                <option value="cancelled">Cancelled</option>
              </select>
            </div>
          </div>
          <div class="grid gap-4 sm:grid-cols-2">
            <div>
              <label class="mb-1.5 block text-xs font-medium text-slate-500">Payout rail</label>
              <select
                v-model="editForm.payout_rail"
                class="w-full rounded-lg border border-(--border-light) bg-(--bg-input) px-3 py-2.5 text-sm text-(--text-primary) outline-none focus:border-accent"
              >
                <option value="mpesa">M-Pesa</option>
                <option value="bank">Bank</option>
                <option value="pan_african">Pan-African</option>
              </select>
            </div>
            <div>
              <label class="mb-1.5 block text-xs font-medium text-slate-500">Due date</label>
              <input
                v-model="editForm.due_at"
                type="date"
                class="w-full rounded-lg border border-(--border-light) bg-(--bg-input) px-3 py-2.5 text-sm text-(--text-primary) outline-none focus:border-accent"
              />
            </div>
          </div>
          <button
            type="submit"
            :disabled="updateGig.isPending.value"
            class="btn-primary w-full"
            :class="{ 'opacity-60': updateGig.isPending.value }"
          >
            {{ updateGig.isPending.value ? 'Saving...' : 'Save changes' }}
          </button>
        </form>
      </AppSlideOver>

      <AppSlideOver v-model:open="showAddMilestone" title="Add milestone">
        <form class="space-y-4" @submit.prevent="submitMilestone">
          <div>
            <label class="mb-1.5 block text-xs font-medium text-slate-500">Name</label>
            <input
              v-model="milestoneForm.name"
              type="text"
              placeholder="Discovery phase"
              class="w-full rounded-lg border border-(--border-light) bg-(--bg-input) px-3 py-2.5 text-sm text-(--text-primary) outline-none focus:border-accent"
            />
          </div>
          <div>
            <label class="mb-1.5 block text-xs font-medium text-slate-500">Amount</label>
            <input
              v-model="milestoneForm.amount"
              type="number"
              min="1"
              step="0.01"
              placeholder="10000"
              class="w-full rounded-lg border border-(--border-light) bg-(--bg-input) px-3 py-2.5 text-sm text-(--text-primary) outline-none focus:border-accent"
            />
          </div>
          <div>
            <label class="mb-1.5 block text-xs font-medium text-slate-500">Due date</label>
            <input
              v-model="milestoneForm.due_at"
              type="date"
              class="w-full rounded-lg border border-(--border-light) bg-(--bg-input) px-3 py-2.5 text-sm text-(--text-primary) outline-none focus:border-accent"
            />
          </div>
          <button
            type="submit"
            :disabled="addMilestone.isPending.value"
            class="btn-primary w-full"
            :class="{ 'opacity-60': addMilestone.isPending.value }"
          >
            {{ addMilestone.isPending.value ? 'Adding...' : 'Add milestone' }}
          </button>
        </form>
      </AppSlideOver>

      <AppSlideOver v-model:open="showEditMilestone" title="Edit milestone">
        <form class="space-y-4" @submit.prevent="submitEditMilestone">
          <div>
            <label class="mb-1.5 block text-xs font-medium text-slate-500">Name</label>
            <input
              v-model="editMilestoneForm.name"
              type="text"
              class="w-full rounded-lg border border-(--border-light) bg-(--bg-input) px-3 py-2.5 text-sm text-(--text-primary) outline-none focus:border-accent"
            />
          </div>
          <div>
            <label class="mb-1.5 block text-xs font-medium text-slate-500">Amount</label>
            <input
              v-model="editMilestoneForm.amount"
              type="number"
              min="1"
              step="0.01"
              class="w-full rounded-lg border border-(--border-light) bg-(--bg-input) px-3 py-2.5 text-sm text-(--text-primary) outline-none focus:border-accent"
            />
          </div>
          <div>
            <label class="mb-1.5 block text-xs font-medium text-slate-500">Due date</label>
            <input
              v-model="editMilestoneForm.due_at"
              type="date"
              class="w-full rounded-lg border border-(--border-light) bg-(--bg-input) px-3 py-2.5 text-sm text-(--text-primary) outline-none focus:border-accent"
            />
          </div>
          <button
            type="submit"
            :disabled="updateMilestone.isPending.value"
            class="btn-primary w-full"
            :class="{ 'opacity-60': updateMilestone.isPending.value }"
          >
            {{ updateMilestone.isPending.value ? 'Saving...' : 'Save changes' }}
          </button>
        </form>
      </AppSlideOver>

      <!-- Delete milestone confirmation -->
      <Teleport to="body">
        <Transition name="fade">
          <div
            v-if="pendingDeleteMilestone"
            class="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm"
            @click.self="pendingDeleteMilestone = null"
          >
            <div class="w-full max-w-sm rounded-xl bg-(--bg-input) p-6 shadow-xl">
              <h3 class="font-heading text-base text-(--text-primary)">Delete milestone</h3>
              <p class="mt-2 text-sm text-slate-500">
                Are you sure you want to delete <strong>{{ pendingDeleteMilestone.name }}</strong>? This cannot be undone.
              </p>
              <div class="mt-5 flex justify-end gap-2">
                <button
                  class="btn-secondary"
                  @click="pendingDeleteMilestone = null"
                >
                  Cancel
                </button>
                <button
                  class="btn-primary !bg-red-500 hover:!bg-red-600"
                  :disabled="deleteMilestone.isPending.value"
                  :class="{ 'opacity-60': deleteMilestone.isPending.value }"
                  @click="confirmDeleteMilestone"
                >
                  {{ deleteMilestone.isPending.value ? 'Deleting...' : 'Delete' }}
                </button>
              </div>
            </div>
          </div>
        </Transition>
      </Teleport>
    </template>
  </div>
</template>
