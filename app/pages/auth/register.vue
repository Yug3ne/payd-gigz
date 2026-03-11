<script setup lang="ts">
import { authService } from "~/services/auth";

definePageMeta({
  layout: false,
});

const router = useRouter();
const state = useAuthState();

const form = reactive({
  name: "",
  email: "",
  tenant_name: "",
  password: "",
});
const error = ref("");
const loading = ref(false);

async function submit() {
  error.value = "";
  loading.value = true;
  try {
    const { data } = await authService.register({
      name: form.name,
      email: form.email,
      password: form.password,
      tenant_name: form.tenant_name || `${form.name}'s workspace`,
    });
    state.value.user = data.user;
    state.value.tenant = data.tenant;
    state.value.loaded = true;
    await router.push("/");
  } catch (e: any) {
    error.value = e?.response?.data?.statusMessage || "Failed to create account";
  } finally {
    loading.value = false;
  }
}
</script>

<template>
  <main class="flex min-h-screen items-center justify-center bg-(--bg-secondary) p-4">
    <form class="surface-card w-full max-w-md space-y-4 p-6" @submit.prevent="submit">
      <h1 class="font-heading text-xl text-(--text-primary)">Create account</h1>

      <p v-if="error" class="alert-error">{{ error }}</p>

      <div>
        <label class="mb-1.5 block text-xs font-medium text-slate-500">Name</label>
        <input
          v-model="form.name"
          type="text"
          required
          class="w-full rounded-lg border border-(--border-light) bg-(--bg-input) px-3 py-2.5 text-sm text-(--text-primary) outline-none focus:border-accent"
        />
      </div>

      <div>
        <label class="mb-1.5 block text-xs font-medium text-slate-500">Workspace name</label>
        <input
          v-model="form.tenant_name"
          type="text"
          placeholder="Acme Gig Ops"
          class="w-full rounded-lg border border-(--border-light) bg-(--bg-input) px-3 py-2.5 text-sm text-(--text-primary) outline-none focus:border-accent"
        />
      </div>

      <div>
        <label class="mb-1.5 block text-xs font-medium text-slate-500">Email</label>
        <input
          v-model="form.email"
          type="email"
          required
          class="w-full rounded-lg border border-(--border-light) bg-(--bg-input) px-3 py-2.5 text-sm text-(--text-primary) outline-none focus:border-accent"
        />
      </div>

      <div>
        <label class="mb-1.5 block text-xs font-medium text-slate-500">Password</label>
        <input
          v-model="form.password"
          type="password"
          minlength="8"
          required
          class="w-full rounded-lg border border-(--border-light) bg-(--bg-input) px-3 py-2.5 text-sm text-(--text-primary) outline-none focus:border-accent"
        />
      </div>

      <button type="submit" class="btn-primary w-full" :disabled="loading">
        {{ loading ? "Creating..." : "Create account" }}
      </button>

      <p class="text-center text-sm text-slate-400">
        Already have an account?
        <NuxtLink to="/auth/login" class="text-(--color-accent) hover:underline">Sign in</NuxtLink>
      </p>
    </form>
  </main>
</template>
