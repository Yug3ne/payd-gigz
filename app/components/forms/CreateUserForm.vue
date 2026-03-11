<script setup lang="ts">
const emit = defineEmits<{
  success: [];
}>();

const props = defineProps<{
  defaultRole?: "client" | "talent";
}>();

const createUser = useCreateUser();

const form = reactive({
  name: "",
  email: "",
  phone: "",
  role: props.defaultRole || ("client" as "client" | "talent" | "admin"),
});

const error = ref("");

async function submit() {
  error.value = "";

  if (!form.name || !form.email) {
    error.value = "Name and email are required";
    return;
  }

  try {
    await createUser.mutateAsync({
      name: form.name,
      email: form.email,
      phone: form.phone || undefined,
      role: form.role,
    });
    emit("success");
  } catch (e: any) {
    error.value = e?.response?.data?.statusMessage || e?.message || "Failed to create user";
  }
}
</script>

<template>
  <form class="space-y-4" @submit.prevent="submit">
    <div v-if="error" class="alert-error">
      {{ error }}
    </div>

    <div>
      <label class="mb-1.5 block text-xs font-medium text-slate-500">Name</label>
      <input
        v-model="form.name"
        type="text"
        placeholder="John Doe"
        class="w-full rounded-lg border border-(--border-light) bg-(--bg-input) px-3 py-2.5 text-sm text-(--text-primary) outline-none focus:border-accent"
      />
    </div>

    <div>
      <label class="mb-1.5 block text-xs font-medium text-slate-500">Email</label>
      <input
        v-model="form.email"
        type="email"
        placeholder="john@example.com"
        class="w-full rounded-lg border border-(--border-light) bg-(--bg-input) px-3 py-2.5 text-sm text-(--text-primary) outline-none focus:border-accent"
      />
    </div>

    <div>
      <label class="mb-1.5 block text-xs font-medium text-slate-500">Phone</label>
      <input
        v-model="form.phone"
        type="tel"
        placeholder="0712345678"
        class="w-full rounded-lg border border-(--border-light) bg-(--bg-input) px-3 py-2.5 text-sm text-(--text-primary) outline-none focus:border-accent"
      />
    </div>

    <div>
      <label class="mb-1.5 block text-xs font-medium text-slate-500">Role</label>
      <div class="flex gap-2">
        <button
          type="button"
          class="flex-1 rounded-lg border px-3 py-2 text-sm font-medium transition-colors"
          :class="form.role === 'client'
            ? 'border-accent bg-accent/10 text-accent'
            : 'border-(--border-light) text-slate-500 hover:bg-(--bg-secondary)'"
          @click="form.role = 'client'"
        >
          Client
        </button>
        <button
          type="button"
          class="flex-1 rounded-lg border px-3 py-2 text-sm font-medium transition-colors"
          :class="form.role === 'talent'
            ? 'border-accent bg-accent/10 text-accent'
            : 'border-(--border-light) text-slate-500 hover:bg-(--bg-secondary)'"
          @click="form.role = 'talent'"
        >
          Talent
        </button>
      </div>
    </div>

    <button
      type="submit"
      :disabled="createUser.isPending.value"
      class="btn-primary w-full"
      :class="{ 'opacity-60': createUser.isPending.value }"
    >
      {{ createUser.isPending.value ? 'Adding...' : 'Add user' }}
    </button>
  </form>
</template>
