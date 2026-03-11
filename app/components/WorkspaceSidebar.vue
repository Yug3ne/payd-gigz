<script setup lang="ts">
import {
  ArrowRightLeft,
  BriefcaseBusiness,
  LayoutDashboard,
  Settings,
  ShieldCheck,
  Wallet,
} from "lucide-vue-next";

const route = useRoute();
const isCollapsed = useState<boolean>("sidebar-collapsed", () => false);

const navItems = [
  { label: "Overview", icon: LayoutDashboard, to: "/" },
  { label: "Gigs", icon: BriefcaseBusiness, to: "/gigs" },
  { label: "Escrow", icon: ArrowRightLeft, to: "/escrow" },
  { label: "Wallets", icon: Wallet, to: "/wallets" },
  { label: "Approvals", icon: ShieldCheck, to: "/approvals" },
  { label: "Settings", icon: Settings, to: "/settings" },
];

const isActive = (to: string) => {
  if (to === "/") {
    return route.path === "/";
  }

  return route.path === to || route.path.startsWith(`${to}/`);
};
</script>

<template>
  <aside
    class="hidden flex-col rounded-xl border border-(--border-light) shadow-soft transition-all duration-300 lg:flex"
    :style="{ background: 'var(--bg-primary)' }"
    :class="isCollapsed ? 'lg:w-[72px]' : 'lg:w-64'"
  >
    <div
      class="flex h-16 items-center border-b border-(--border-light) transition-all duration-300"
      :class="isCollapsed ? 'justify-center px-3' : 'px-5'"
    >
      <div class="flex h-8 w-8 items-center justify-center rounded-lg bg-primary text-xs font-bold text-white">
        PG
      </div>
      <div v-if="!isCollapsed" class="ml-3 min-w-0">
        <p class="font-heading text-sm font-medium text-(--text-primary)">Payd Gigz</p>
        <p class="text-xs text-slate-400">Workspace</p>
      </div>
    </div>

    <nav class="flex-1 py-4" :class="isCollapsed ? 'px-2' : 'px-3'">
      <NuxtLink
        v-for="item in navItems"
        :key="item.label"
        :to="item.to"
        :title="isCollapsed ? item.label : undefined"
        :class="[
          'mb-0.5 flex rounded-lg py-2.5 text-sm font-medium transition-all duration-150',
          isCollapsed ? 'justify-center px-2' : 'items-center gap-3 px-3',
          isActive(item.to)
            ? 'bg-primary text-white shadow-md'
            : 'text-slate-500 hover:bg-(--bg-secondary) hover:text-(--text-primary)',
        ]"
      >
        <component :is="item.icon" class="h-4 w-4 shrink-0" />
        <span v-if="!isCollapsed" class="font-heading">{{ item.label }}</span>
      </NuxtLink>
    </nav>
  </aside>
</template>
