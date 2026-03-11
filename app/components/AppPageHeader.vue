<script setup lang="ts">
defineProps<{
  title: string;
}>();
</script>

<template>
  <div class="flex items-center justify-between gap-4">
    <h2 class="font-heading text-xl text-(--text-primary)">
      {{ title }}
    </h2>
    <div class="flex flex-wrap gap-2">
      <slot />
    </div>
  </div>
</template>
