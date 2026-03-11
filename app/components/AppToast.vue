<script setup lang="ts">
import { CheckCircle, XCircle, Info } from "lucide-vue-next";

const { toasts } = useToast();

const iconMap = { success: CheckCircle, error: XCircle, info: Info };
const colorMap = {
  success: "toast-success",
  error: "toast-error",
  info: "toast-info",
};
</script>

<template>
  <Teleport to="body">
    <div class="fixed bottom-4 right-4 z-100 flex flex-col gap-2">
      <TransitionGroup
        enter-active-class="transition-all duration-300"
        leave-active-class="transition-all duration-200"
        enter-from-class="translate-y-2 opacity-0"
        leave-to-class="translate-x-4 opacity-0"
      >
        <div
          v-for="toast in toasts"
          :key="toast.id"
          class="flex items-center gap-2.5 rounded-lg border px-4 py-3 text-sm shadow-md"
          :class="colorMap[toast.type]"
        >
          <component :is="iconMap[toast.type]" class="h-4 w-4 shrink-0" />
          {{ toast.message }}
        </div>
      </TransitionGroup>
    </div>
  </Teleport>
</template>
