<script setup lang="ts">
import { inject } from 'vue'
import { TABS_VARIANT } from './variants'

defineProps<{ count: number; highlighted?: boolean }>()

const variant = inject(TABS_VARIANT, 'default')
</script>

<template>
  <span
    data-slot="tabs-badge"
    class="inline-flex items-center justify-center rounded-full px-1.5 tabular-nums"
    :class="[
      variant === 'solid' ? 'h-6 min-w-6 text-sm' : 'h-5 min-w-5 text-xs',
      highlighted
        ? 'bg-primary text-primary-foreground'
        : variant === 'solid'
          ? 'bg-card text-foreground'
          : 'bg-foreground/8 text-muted-foreground',
    ]"
  >
    {{ count }}
  </span>
</template>
