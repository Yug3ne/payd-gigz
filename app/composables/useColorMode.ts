type ColorMode = "light" | "dark";

const STORAGE_KEY = "payd-gigz-color-mode";

const mode = ref<ColorMode>("dark");

function applyMode(value: ColorMode) {
  if (import.meta.server) return;
  const el = document.documentElement;
  if (value === "dark") {
    el.classList.add("dark");
  } else {
    el.classList.remove("dark");
  }
}

export function useColorMode() {
  const isDark = computed(() => mode.value === "dark");

  function toggle() {
    mode.value = mode.value === "dark" ? "light" : "dark";
  }

  function set(value: ColorMode) {
    mode.value = value;
  }

  if (import.meta.client) {
    const saved = localStorage.getItem(STORAGE_KEY) as ColorMode | null;
    if (saved === "light" || saved === "dark") {
      mode.value = saved;
    }
    applyMode(mode.value);

    watch(mode, (value) => {
      localStorage.setItem(STORAGE_KEY, value);
      applyMode(value);
    });
  }

  return { mode: readonly(mode), isDark, toggle, set };
}
