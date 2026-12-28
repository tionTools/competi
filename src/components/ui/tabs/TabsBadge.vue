<script setup lang="ts">
import { inject } from 'vue'
import { TABS_VARIANT } from './variants'

defineProps<{ count: number; highlighted?: boolean }>()

const variant = inject(TABS_VARIANT, 'line')
</script>

<template>
  <span
    data-slot="tabs-badge"
    class="inline-flex h-6 min-w-6 items-center justify-center rounded-full px-1.5 text-sm tabular-nums"
    :class="[
      highlighted
        ? 'bg-primary text-primary-foreground'
        : variant === 'solid'
          ? 'bg-card text-foreground'
          : 'bg-muted text-foreground',
    ]"
  >
    {{ count }}
  </span>
</template>
