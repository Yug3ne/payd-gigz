<script setup lang="ts">
defineProps<{
  label: string;
  value: string;
  hint: string;
  tone?: "default" | "success" | "warning" | "info";
}>();

const toneClassMap = {
  default: "metric-card",
  success: "metric-card metric-card--success",
  warning: "metric-card metric-card--warning",
  info: "metric-card metric-card--info",
} as const;
</script>

<template>
  <article :class="toneClassMap[tone ?? 'default']">
    <p class="text-xs text-slate-400">{{ label }}</p>
    <p class="mt-3 font-heading text-xl text-(--text-primary)">
      {{ value }}
    </p>
    <p class="mt-2 text-xs leading-5 text-slate-400">{{ hint }}</p>
  </article>
</template>
