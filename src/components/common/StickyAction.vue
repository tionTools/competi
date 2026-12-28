<script setup lang="ts">
/**
 * The page's main button, at the bottom of the screen while the rest scrolls. It comes last on the page: `-mb-6`
 * covers the padding of `MainLayout.vue`.
 */
</script>

<template>
  <div data-sticky-action class="sticky bottom-0 z-1 -mb-6 grid gap-2 bg-background pt-2 pb-6">
    <slot />
  </div>
</template>
