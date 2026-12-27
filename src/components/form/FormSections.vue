<script setup lang="ts">
/**
 * The places of a form's parts, the same in every form. On a page the action stays at the bottom of the screen while
 * the rest scrolls; without `isPage`, in a dialog, it just comes last.
 */
defineProps<{ isPage?: boolean }>()
</script>

<template>
  <div class="flex flex-1 flex-col gap-6">
    <slot name="header" />
    <div class="grid grid-cols-[minmax(0,1fr)] gap-6"><slot /></div>
    <div v-if="$slots.warning" class="mt-auto"><slot name="warning" /></div>
    <div
      class="grid gap-2"
      :class="
        isPage && [
          'sticky bottom-0 z-1 -mb-6 bg-background pt-2 pb-6',
          !$slots.warning && 'mt-auto',
        ]
      "
      :data-sticky-action="isPage || undefined"
    >
      <slot name="action" />
    </div>
  </div>
</template>
