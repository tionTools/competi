<script setup lang="ts">
import type { HTMLAttributes } from 'vue'
import { cn } from '@/lib/utils'
import { badgeVariants, type BadgeVariants } from '.'

const {
  color = 1,
  size = 'md',
  class: className,
} = defineProps<{
  color?: BadgeVariants['color']
  size?: BadgeVariants['size']
  class?: HTMLAttributes['class']
}>()
</script>

<template>
  <span data-slot="badge" :class="cn(badgeVariants({ color, size }), className)">
    <slot />
  </span>
</template>
