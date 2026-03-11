<script setup lang="ts">
const props = defineProps<{
  tone?: "success" | "warning" | "info" | "neutral";
}>();

const toneClass = computed(() => {
  switch (props.tone) {
    case "success":
      return "status-pill status-pill--success";
    case "warning":
      return "status-pill status-pill--warning";
    case "info":
      return "status-pill status-pill--info";
    default:
      return "status-pill status-pill--neutral-dark";
  }
});
</script>

<template>
  <span :class="toneClass">
    <slot />
  </span>
</template>
