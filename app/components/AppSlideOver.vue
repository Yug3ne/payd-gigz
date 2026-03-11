<script setup lang="ts">
import { DialogRoot, DialogPortal, DialogOverlay, DialogContent, DialogTitle, DialogClose } from "reka-ui";
import { X } from "lucide-vue-next";

defineProps<{
  title: string;
}>();

const open = defineModel<boolean>("open", { default: false });
</script>

<template>
  <DialogRoot v-model:open="open">
    <DialogPortal>
      <DialogOverlay class="fixed inset-0 z-40 bg-black/30 backdrop-blur-sm" />
      <DialogContent
        class="fixed inset-y-0 right-0 z-50 flex w-full max-w-md flex-col border-l border-(--border-light) shadow-2xl"
        :style="{ background: 'var(--bg-primary)' }"
      >
        <div class="flex items-center justify-between border-b border-(--border-light) px-5 py-4">
          <DialogTitle class="font-heading text-lg text-(--text-primary)">
            {{ title }}
          </DialogTitle>
          <DialogClose
            class="inline-flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 transition-colors hover:bg-(--bg-secondary) hover:text-(--text-primary)"
          >
            <X class="h-4 w-4" />
          </DialogClose>
        </div>
        <div class="flex-1 overflow-y-auto p-5">
          <slot />
        </div>
      </DialogContent>
    </DialogPortal>
  </DialogRoot>
</template>
