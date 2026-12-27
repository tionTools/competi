<script setup lang="ts">
import { computed } from 'vue'
import type { Match } from '@/types/shared/competition'

const props = defineProps<{ match: Match }>()

/** The rows of the game's table, the smaller one first. */
const label = computed(() =>
  props.match.sides
    .map((side) => side + 1)
    .sort((a, b) => a - b)
    .join('–'),
)

const state = computed(() => {
  if (props.match.score) {
    return { label: 'закончен', class: 'border-transparent bg-foreground/8 text-muted-foreground' }
  }
  return props.match.table === null
    ? { label: 'ожидает', class: '' }
    : { label: 'играют', class: 'border-success bg-success/15' }
})
</script>

<template>
  <span
    class="inline-flex h-6 min-w-9 items-center justify-center rounded-sm border px-1.5 text-xs font-semibold tabular-nums"
    :class="state.class"
  >
    {{ label }}<span class="sr-only"> {{ state.label }}</span>
  </span>
</template>
