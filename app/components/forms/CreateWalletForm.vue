<script setup lang="ts">
const emit = defineEmits<{
  success: [];
}>();

const createWallet = useCreateWallet();

const form = reactive({
  external_id: "",
  label: "",
});

const error = ref("");

async function submit() {
  error.value = "";

  if (!form.external_id) {
    error.value = "External ID is required";
    return;
  }

  try {
    await createWallet.mutateAsync({
      external_id: form.external_id,
      label: form.label || undefined,
    });
    emit("success");
  } catch (e: any) {
    error.value = e?.response?.data?.statusMessage || e?.message || "Failed to create wallet";
  }
}
</script>

<template>
  <form class="space-y-4" @submit.prevent="submit">
    <div v-if="error" class="alert-error">
      {{ error }}
    </div>

    <div>
      <label class="mb-1.5 block text-xs font-medium text-slate-500">External ID</label>
      <input
        v-model="form.external_id"
        type="text"
        placeholder="user_123 or unique identifier"
        class="w-full rounded-lg border border-(--border-light) bg-(--bg-input) px-3 py-2.5 text-sm text-(--text-primary) outline-none focus:border-accent"
      />
      <p class="mt-1 text-xs text-slate-400">Your platform's user or wallet identifier</p>
    </div>

    <div>
      <label class="mb-1.5 block text-xs font-medium text-slate-500">Label</label>
      <input
        v-model="form.label"
        type="text"
        placeholder="John's Wallet"
        class="w-full rounded-lg border border-(--border-light) bg-(--bg-input) px-3 py-2.5 text-sm text-(--text-primary) outline-none focus:border-accent"
      />
    </div>

    <button
      type="submit"
      :disabled="createWallet.isPending.value"
      class="btn-primary w-full"
      :class="{ 'opacity-60': createWallet.isPending.value }"
    >
      {{ createWallet.isPending.value ? 'Creating...' : 'Create wallet' }}
    </button>
  </form>
</template>
