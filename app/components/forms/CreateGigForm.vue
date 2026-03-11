<script setup lang="ts">
const emit = defineEmits<{
  success: [id: string];
}>();

const createGig = useCreateGig();
const { data: clients } = useUserList(ref("client"));
const { data: talents } = useUserList(ref("talent"));

const form = reactive({
  title: "",
  description: "",
  client_id: "",
  talent_id: "",
  category: "",
  budget: "",
  currency: "KES",
  payout_rail: "mpesa",
  due_at: "",
});

// Dynamic milestones
const milestones = ref<{ name: string; amount: string; due_at: string }[]>([]);

function addMilestone() {
  milestones.value.push({ name: "", amount: "", due_at: "" });
}

function removeMilestone(i: number) {
  milestones.value.splice(i, 1);
}

const error = ref("");

async function submit() {
  error.value = "";

  if (!form.title || !form.client_id || !form.budget) {
    error.value = "Title, client, and budget are required";
    return;
  }

  try {
    const result = await createGig.mutateAsync({
      ...form,
      budget: parseFloat(form.budget),
      due_at: form.due_at || undefined,
      milestones: milestones.value
        .filter((m) => m.name && m.amount)
        .map((m) => ({
          name: m.name,
          amount: parseFloat(m.amount),
          due_at: m.due_at || undefined,
        })),
    });
    emit("success", result.id);
  } catch (e: any) {
    error.value = e?.response?.data?.statusMessage || e?.message || "Failed to create gig";
  }
}
</script>

<template>
  <form class="space-y-4" @submit.prevent="submit">
    <div v-if="error" class="alert-error">
      {{ error }}
    </div>

    <div>
      <label class="mb-1.5 block text-xs font-medium text-slate-500">Title</label>
      <input
        v-model="form.title"
        type="text"
        placeholder="Brand identity retainer"
        class="w-full rounded-lg border border-(--border-light) bg-(--bg-input) px-3 py-2.5 text-sm text-(--text-primary) outline-none focus:border-accent"
      />
    </div>

    <div>
      <label class="mb-1.5 block text-xs font-medium text-slate-500">Description</label>
      <textarea
        v-model="form.description"
        rows="2"
        placeholder="Brief description of the gig"
        class="w-full resize-none rounded-lg border border-(--border-light) bg-(--bg-input) px-3 py-2.5 text-sm text-(--text-primary) outline-none focus:border-accent"
      />
    </div>

    <div class="grid gap-4 sm:grid-cols-2">
      <div>
        <label class="mb-1.5 block text-xs font-medium text-slate-500">Client</label>
        <select
          v-model="form.client_id"
          class="w-full rounded-lg border border-(--border-light) bg-(--bg-input) px-3 py-2.5 text-sm text-(--text-primary) outline-none focus:border-accent"
        >
          <option value="" disabled>Select client</option>
          <option v-for="c in clients" :key="c.id" :value="c.id">{{ c.name }}</option>
        </select>
      </div>
      <div>
        <label class="mb-1.5 block text-xs font-medium text-slate-500">Talent</label>
        <select
          v-model="form.talent_id"
          class="w-full rounded-lg border border-(--border-light) bg-(--bg-input) px-3 py-2.5 text-sm text-(--text-primary) outline-none focus:border-accent"
        >
          <option value="">Unassigned</option>
          <option v-for="t in talents" :key="t.id" :value="t.id">{{ t.name }}</option>
        </select>
      </div>
    </div>

    <div class="grid gap-4 sm:grid-cols-3">
      <div>
        <label class="mb-1.5 block text-xs font-medium text-slate-500">Budget</label>
        <input
          v-model="form.budget"
          type="number"
          min="1"
          step="0.01"
          placeholder="50000"
          class="w-full rounded-lg border border-(--border-light) bg-(--bg-input) px-3 py-2.5 text-sm text-(--text-primary) outline-none focus:border-accent"
        />
      </div>
      <div>
        <label class="mb-1.5 block text-xs font-medium text-slate-500">Category</label>
        <input
          v-model="form.category"
          type="text"
          placeholder="Design, Frontend..."
          class="w-full rounded-lg border border-(--border-light) bg-(--bg-input) px-3 py-2.5 text-sm text-(--text-primary) outline-none focus:border-accent"
        />
      </div>
      <div>
        <label class="mb-1.5 block text-xs font-medium text-slate-500">Due date</label>
        <input
          v-model="form.due_at"
          type="date"
          class="w-full rounded-lg border border-(--border-light) bg-(--bg-input) px-3 py-2.5 text-sm text-(--text-primary) outline-none focus:border-accent"
        />
      </div>
    </div>

    <!-- Milestones -->
    <div>
      <div class="flex items-center justify-between">
        <label class="text-xs font-medium text-slate-500">Milestones</label>
        <button
          type="button"
          class="text-xs font-medium text-accent hover:underline"
          @click="addMilestone"
        >
          + Add milestone
        </button>
      </div>

      <div v-if="milestones.length" class="mt-2 space-y-2">
        <div
          v-for="(m, i) in milestones"
          :key="i"
          class="flex items-start gap-2 rounded-lg border border-(--border-light) bg-(--bg-secondary) p-3"
        >
          <div class="flex-1 space-y-2">
            <input
              v-model="m.name"
              type="text"
              placeholder="Milestone name"
              class="w-full rounded-md border border-(--border-light) bg-(--bg-input) px-2.5 py-1.5 text-sm outline-none focus:border-accent"
            />
            <div class="flex gap-2">
              <input
                v-model="m.amount"
                type="number"
                min="1"
                step="0.01"
                placeholder="Amount"
                class="w-1/2 rounded-md border border-(--border-light) bg-(--bg-input) px-2.5 py-1.5 text-sm outline-none focus:border-accent"
              />
              <input
                v-model="m.due_at"
                type="date"
                class="w-1/2 rounded-md border border-(--border-light) bg-(--bg-input) px-2.5 py-1.5 text-sm outline-none focus:border-accent"
              />
            </div>
          </div>
          <button
            type="button"
            class="mt-1 text-xs text-red-400 hover:text-red-600"
            @click="removeMilestone(i)"
          >
            Remove
          </button>
        </div>
      </div>
      <p v-else class="mt-2 text-xs text-slate-400">No milestones yet. You can add them later too.</p>
    </div>

    <button
      type="submit"
      :disabled="createGig.isPending.value"
      class="btn-primary w-full"
      :class="{ 'opacity-60': createGig.isPending.value }"
    >
      {{ createGig.isPending.value ? 'Creating...' : 'Create gig' }}
    </button>
  </form>
</template>
