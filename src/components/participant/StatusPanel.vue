<script setup lang="ts">
import { cva } from 'class-variance-authority'
import type { Status } from './status'

const panelVariants = cva('grid gap-5 rounded-xl border-2 p-4 text-center', {
  variants: {
    tone: {
      calm: 'bg-muted',
      attention: 'border-warning-foreground bg-warning text-warning-foreground',
      active: 'border-success bg-success/10',
      done: 'border-done bg-done/10',
    },
  },
})

/** Read by elderly people at a glance: one short call to act, and as few words below it as possible. */
defineProps<{ status: Status }>()
</script>

<template>
  <section :class="panelVariants({ tone: status.tone })">
    <div role="status" class="grid gap-1">
      <h2 class="text-[clamp(1.5rem,8vw,2.25rem)] leading-tight font-bold text-balance uppercase">
        {{ status.title }}
      </h2>
      <p class="text-lg text-balance">{{ status.text }}</p>
    </div>
    <slot />
  </section>
</template>
