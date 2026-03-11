<script setup lang="ts">
useHead({
  script: [
    {
      innerHTML: `(function(){var m=localStorage.getItem('payd-gigz-color-mode');if(!m)m='dark';if(m==='dark')document.documentElement.classList.add('dark')})()`,
      tagPosition: "head",
    },
  ],
});
</script>

<template>
  <NuxtLayout>
    <NuxtPage />
  </NuxtLayout>
</template>