<script setup lang="ts">
import { Plus, UserPlus } from "lucide-vue-next";

definePageMeta({
  title: "Gigs",
});

const toast = useToast();
const router = useRouter();
const { data: gigs, isLoading } = useGigList();

const showCreate = ref(false);
const showAddUser = ref(false);

function onGigCreated(id: string) {
  showCreate.value = false;
  toast.success("Gig created");
  router.push(`/gigs/${id}`);
}

function onUserCreated() {
  showAddUser.value = false;
  toast.success("User added");
}

function gigStatusTone(status: string) {
  const map: Record<string, "success" | "warning" | "info" | "neutral"> = {
    draft: "neutral",
    open: "info",
    funded: "info",
    in_progress: "warning",
    completed: "success",
    cancelled: "neutral",
  };
  return map[status] ?? "neutral";
}

function fmtCurrency(amount: number, currency: string) {
  return `${currency} ${amount.toLocaleString()}`;
}
</script>

<template>
  <div class="page-shell space-y-5">
    <AppPageHeader title="Gigs">
      <button class="btn-secondary" @click="showAddUser = true">
        <UserPlus class="h-4 w-4" />
        Add user
      </button>
      <button class="btn-primary" @click="showCreate = true">
        <Plus class="h-4 w-4" />
        New gig
      </button>
    </AppPageHeader>

    <div v-if="isLoading" class="space-y-2">
      <div v-for="i in 3" :key="i" class="skeleton h-12 w-full rounded-lg" />
    </div>

    <div v-else-if="gigs?.length" class="surface-card overflow-hidden">
      <table class="w-full text-left text-sm">
        <thead>
          <tr class="border-b border-(--border-light) bg-(--bg-secondary)">
            <th class="px-5 py-3 text-xs font-medium text-slate-400">Title</th>
            <th class="px-5 py-3 text-xs font-medium text-slate-400">Client</th>
            <th class="px-5 py-3 text-xs font-medium text-slate-400">Talent</th>
            <th class="px-5 py-3 text-xs font-medium text-slate-400">Budget</th>
            <th class="px-5 py-3 text-xs font-medium text-slate-400">Funded</th>
            <th class="px-5 py-3 text-xs font-medium text-slate-400">Escrow</th>
            <th class="px-5 py-3 text-right text-xs font-medium text-slate-400">Status</th>
          </tr>
        </thead>
        <tbody>
          <NuxtLink
            v-for="gig in gigs"
            :key="gig.id"
            :to="`/gigs/${gig.id}`"
            custom
          >
            <template #default="{ navigate }">
              <tr
                class="cursor-pointer border-b border-(--border-light) transition-colors last:border-0 hover:bg-(--bg-secondary)"
                @click="navigate"
              >
                <td class="px-5 py-3.5 font-heading text-(--text-primary)">{{ gig.title }}</td>
                <td class="px-5 py-3.5 text-slate-500">{{ gig.client }}</td>
                <td class="px-5 py-3.5 text-slate-500">{{ gig.talent }}</td>
                <td class="px-5 py-3.5 font-heading text-(--text-primary)">{{ fmtCurrency(gig.budget, gig.currency) }}</td>
                <td class="px-5 py-3.5 font-heading text-(--text-primary)">{{ fmtCurrency(gig.fundedAmount, gig.currency) }}</td>
                <td class="px-5 py-3.5 font-heading text-(--text-primary)">{{ fmtCurrency(gig.escrowedAmount, gig.currency) }}</td>
                <td class="px-5 py-3.5 text-right">
                  <AppStatusPill :tone="gigStatusTone(gig.status)">{{ gig.status }}</AppStatusPill>
                </td>
              </tr>
            </template>
          </NuxtLink>
        </tbody>
      </table>
    </div>

    <div v-else class="surface-card p-8 text-center">
      <p class="text-sm text-slate-400">No gigs yet. Add users first, then create a gig.</p>
      <div class="mt-4 flex justify-center gap-2">
        <button class="btn-secondary" @click="showAddUser = true">
          <UserPlus class="h-4 w-4" />
          Add user
        </button>
        <button class="btn-primary" @click="showCreate = true">
          <Plus class="h-4 w-4" />
          New gig
        </button>
      </div>
    </div>

    <AppSlideOver v-model:open="showCreate" title="Create gig">
      <FormsCreateGigForm @success="onGigCreated" />
    </AppSlideOver>

    <AppSlideOver v-model:open="showAddUser" title="Add user">
      <FormsCreateUserForm @success="onUserCreated" />
    </AppSlideOver>
  </div>
</template>
