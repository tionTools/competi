<script setup lang="ts">
import StickyAction from '@/components/common/StickyAction.vue'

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
    <StickyAction v-if="isPage" :class="{ 'mt-auto': !$slots.warning }">
      <slot name="action" />
    </StickyAction>
    <div v-else class="grid gap-2"><slot name="action" /></div>
  </div>
</template>
