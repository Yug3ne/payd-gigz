<script setup lang="ts">
import {
  ArrowRightLeft,
  Bell,
  BriefcaseBusiness,
  LayoutDashboard,
  LogOut,
  Menu,
  Moon,
  PanelLeft,
  Search,
  Settings,
  ShieldCheck,
  Sun,
  Wallet,
  X,
} from "lucide-vue-next";
import { authService } from "~/services/auth";

const route = useRoute();
const isCollapsed = useState<boolean>("sidebar-collapsed", () => false);
const { isDark, toggle: toggleColorMode } = useColorMode();
const mobileNavOpen = ref(false);

watch(() => route.path, () => { mobileNavOpen.value = false; });

const navItems = [
  { label: "Overview", icon: LayoutDashboard, to: "/" },
  { label: "Gigs", icon: BriefcaseBusiness, to: "/gigs" },
  { label: "Escrow", icon: ArrowRightLeft, to: "/escrow" },
  { label: "Wallets", icon: Wallet, to: "/wallets" },
  { label: "Approvals", icon: ShieldCheck, to: "/approvals" },
  { label: "Settings", icon: Settings, to: "/settings" },
];

const isActive = (to: string) => {
  if (to === "/") return route.path === "/";
  return route.path === to || route.path.startsWith(`${to}/`);
};

const pageTitles: Record<string, string> = {
  "/": "Overview",
  "/gigs": "Gigs",
  "/escrow": "Escrow",
  "/wallets": "Wallets",
  "/approvals": "Approvals",
  "/settings": "Settings",
};

const pageTitle = computed(() => {
  if (route.path.startsWith("/gigs/")) return "Gig detail";
  return pageTitles[route.path] ?? "Workspace";
});

async function logout() {
  await authService.logout();
  const auth = useAuthState();
  auth.value.user = null;
  auth.value.tenant = null;
  auth.value.loaded = true;
  await navigateTo("/auth/login");
}

onMounted(() => {
  const saved = localStorage.getItem("payd-gigz-sidebar-collapsed");
  if (saved !== null) {
    isCollapsed.value = saved === "1";
  }
});

watch(
  isCollapsed,
  (value) => {
    localStorage.setItem("payd-gigz-sidebar-collapsed", value ? "1" : "0");
  },
  { flush: "post" },
);
</script>

<template>
  <div class="min-h-screen bg-(--bg-secondary)">
    <div class="mx-auto flex min-h-screen w-full max-w-[1680px] gap-0 px-3 py-3 md:px-5 md:py-5 lg:gap-5">
      <WorkspaceSidebar />

      <div class="flex min-w-0 flex-1 flex-col gap-3 md:gap-5">
        <header class="surface-card px-4 py-3 md:px-6 md:py-3.5">
          <div class="flex items-center justify-between gap-3">
            <div class="flex items-center gap-3">
              <button
                class="icon-button lg:hidden"
                aria-label="Open menu"
                @click="mobileNavOpen = true"
              >
                <Menu class="h-4 w-4" />
              </button>
              <button
                class="icon-button hidden lg:inline-flex"
                :aria-label="isCollapsed ? 'Expand sidebar' : 'Collapse sidebar'"
                @click="isCollapsed = !isCollapsed"
              >
                <PanelLeft class="h-4 w-4" />
              </button>
              <NuxtLink to="/" class="flex items-center gap-3">
                <div class="hidden h-9 w-9 items-center justify-center rounded-lg bg-primary text-xs font-bold text-white shadow-md sm:flex">
                  PG
                </div>
                <div>
                  <p class="hidden text-[11px] font-semibold uppercase tracking-[0.18em] text-slate-400 sm:block">Payd Gigz</p>
                  <h1 class="font-heading text-base text-(--text-primary) md:text-lg">
                    {{ pageTitle }}
                  </h1>
                </div>
              </NuxtLink>
            </div>

            <div class="flex items-center gap-2">
              <div class="hidden min-w-[240px] items-center gap-2 rounded-lg border border-(--border-light) bg-(--bg-secondary) px-3.5 py-2.5 text-sm text-(--text-muted) lg:flex">
                <Search class="h-3.5 w-3.5" />
                <span>Search gigs or events</span>
              </div>
              <button class="icon-button hidden sm:inline-flex" aria-label="Notifications">
                <Bell class="h-4 w-4" />
              </button>
              <button class="icon-button hidden sm:inline-flex" aria-label="Logout" @click="logout">
                <LogOut class="h-4 w-4" />
              </button>
              <ClientOnly>
                <button
                  class="icon-button"
                  :aria-label="isDark ? 'Switch to light mode' : 'Switch to dark mode'"
                  @click="toggleColorMode"
                >
                  <Sun v-if="isDark" class="h-4 w-4" />
                  <Moon v-else class="h-4 w-4" />
                </button>
              </ClientOnly>
            </div>
          </div>
        </header>

        <main class="flex-1">
          <slot />
        </main>
      </div>
    </div>

    <!-- Mobile nav overlay -->
    <Teleport to="body">
      <Transition name="mobile-nav">
        <div v-if="mobileNavOpen" class="fixed inset-0 z-50 lg:hidden">
          <div class="absolute inset-0 bg-black/40 backdrop-blur-sm" @click="mobileNavOpen = false" />
          <nav
            class="absolute inset-y-0 left-0 flex w-72 flex-col border-r border-(--border-light) shadow-2xl"
            :style="{ background: 'var(--bg-primary)' }"
          >
            <div class="flex h-16 items-center justify-between border-b border-(--border-light) px-5">
              <div class="flex items-center gap-3">
                <div class="flex h-8 w-8 items-center justify-center rounded-lg bg-primary text-xs font-bold text-white">
                  PG
                </div>
                <p class="font-heading text-sm font-medium text-(--text-primary)">Payd Gigz</p>
              </div>
              <button
                class="inline-flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 transition-colors hover:bg-(--bg-secondary) hover:text-(--text-primary)"
                aria-label="Close menu"
                @click="mobileNavOpen = false"
              >
                <X class="h-4 w-4" />
              </button>
            </div>

            <div class="flex-1 overflow-y-auto px-3 py-4">
              <NuxtLink
                v-for="item in navItems"
                :key="item.label"
                :to="item.to"
                :class="[
                  'mb-0.5 flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-all duration-150',
                  isActive(item.to)
                    ? 'bg-primary text-white shadow-md'
                    : 'text-slate-500 hover:bg-(--bg-secondary) hover:text-(--text-primary)',
                ]"
              >
                <component :is="item.icon" class="h-4 w-4 shrink-0" />
                <span class="font-heading">{{ item.label }}</span>
              </NuxtLink>
            </div>

            <div class="border-t border-(--border-light) px-4 py-4">
              <ClientOnly>
                <button
                  class="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-slate-500 transition-colors hover:bg-(--bg-secondary) hover:text-(--text-primary)"
                  @click="toggleColorMode"
                >
                  <Sun v-if="isDark" class="h-4 w-4" />
                  <Moon v-else class="h-4 w-4" />
                  <span class="font-heading">{{ isDark ? 'Light mode' : 'Dark mode' }}</span>
                </button>
              </ClientOnly>
            </div>
          </nav>
        </div>
      </Transition>
    </Teleport>

    <AppToast />
  </div>
</template>

<style scoped>
.mobile-nav-enter-active,
.mobile-nav-leave-active {
  transition: opacity 0.2s ease;
}
.mobile-nav-enter-active nav,
.mobile-nav-leave-active nav {
  transition: transform 0.2s ease;
}
.mobile-nav-enter-from,
.mobile-nav-leave-to {
  opacity: 0;
}
.mobile-nav-enter-from nav,
.mobile-nav-leave-to nav {
  transform: translateX(-100%);
}
</style>
