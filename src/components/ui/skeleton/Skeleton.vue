<script setup lang="ts">
import type { HTMLAttributes } from 'vue'
import { cn } from '@/lib/utils'

interface SkeletonProps {
  class?: HTMLAttributes['class']
}

const props = defineProps<SkeletonProps>()
</script>

<template>
  <div
    data-slot="skeleton"
    :class="
      cn(
        'relative overflow-clip rounded-md bg-skeleton-base before:absolute before:inset-y-0 before:left-0 before:w-[30%] before:-translate-x-full before:bg-linear-to-r before:from-transparent before:via-skeleton-highlight before:to-transparent motion-safe:before:animate-shimmer',
        props.class,
      )
    "
  />
</template>
