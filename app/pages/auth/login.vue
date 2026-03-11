<script setup lang="ts">
import { authService } from "~/services/auth";

definePageMeta({
  layout: false,
});

const router = useRouter();
const state = useAuthState();

const form = reactive({
  email: "",
  password: "",
});
const error = ref("");
const loading = ref(false);

async function submit() {
  error.value = "";
  loading.value = true;
  try {
    const { data } = await authService.login({
      email: form.email,
      password: form.password,
    });
    state.value.user = data.user;
    state.value.tenant = data.tenant;
    state.value.loaded = true;
    await router.push("/");
  } catch (e: any) {
    error.value = e?.response?.data?.statusMessage || "Invalid credentials";
  } finally {
    loading.value = false;
  }
}
</script>

<template>
  <main class="flex min-h-screen items-center justify-center bg-(--bg-secondary) p-4">
    <form class="surface-card w-full max-w-md space-y-4 p-6" @submit.prevent="submit">
      <h1 class="font-heading text-xl text-(--text-primary)">Sign in</h1>

      <p v-if="error" class="alert-error">{{ error }}</p>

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
          required
          class="w-full rounded-lg border border-(--border-light) bg-(--bg-input) px-3 py-2.5 text-sm text-(--text-primary) outline-none focus:border-accent"
        />
      </div>

      <button type="submit" class="btn-primary w-full" :disabled="loading">
        {{ loading ? "Signing in..." : "Sign in" }}
      </button>

      <p class="text-center text-sm text-slate-400">
        New here?
        <NuxtLink to="/auth/register" class="text-(--color-accent) hover:underline">Create account</NuxtLink>
      </p>
    </form>
  </main>
</template>
