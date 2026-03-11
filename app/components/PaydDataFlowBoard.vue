<script setup lang="ts">
import type { EndpointMapItem } from "../types/prototype";

defineProps<{
  rows: EndpointMapItem[];
}>();
</script>

<template>
  <section class="surface-card p-5">
    <div class="flex items-end justify-between gap-4">
      <div>
        <p class="eyebrow">API map</p>
        <h2 class="mt-1.5 text-xl text-(--text-primary)">UI to Payd Connect</h2>
      </div>
    </div>

    <div class="mt-5 grid gap-2.5">
      <div
        v-for="row in rows"
        :key="row.label"
        class="grid gap-2.5 inner-tile md:grid-cols-[1.1fr_1.2fr_1.2fr_1fr]"
      >
        <div class="min-w-0">
          <p class="summary-label text-[10px]">Action</p>
          <p class="mt-1 font-heading text-sm leading-6 text-(--text-primary)">{{ row.label }}</p>
        </div>
        <div class="min-w-0">
          <p class="summary-label text-[10px]">Nuxt route</p>
          <p class="mt-1 break-all text-xs leading-5 text-slate-500">{{ row.serverRoute }}</p>
        </div>
        <div class="min-w-0">
          <p class="summary-label text-[10px]">Payd Connect</p>
          <p class="mt-1 break-all text-xs leading-5 text-slate-500">{{ row.paydRoute }}</p>
        </div>
        <div class="min-w-0">
          <p class="summary-label text-[10px]">Result</p>
          <p class="mt-1 text-xs leading-5 text-slate-500">{{ row.result }}</p>
        </div>
      </div>
    </div>
  </section>
</template>
