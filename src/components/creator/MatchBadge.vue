<script setup lang="ts">
import { computed, type Component } from 'vue'
import BellIcon from '@/components/icons/BellIcon.vue'
import CheckIcon from '@/components/icons/CheckIcon.vue'
import ConflictIcon from '@/components/icons/ConflictIcon.vue'
import LiveIcon from '@/components/icons/LiveIcon.vue'
import ReportIcon from '@/components/icons/ReportIcon.vue'
import type { Match } from '@/types/shared/competition'
import { matchState, type MatchState } from './matchState'

const props = defineProps<{ match: Match }>()

/** The rows of the game's table, in the same order as in the match's card and its score. */
const label = computed(() => props.match.sides.map((side) => side + 1).join('–'))

const STATES: Record<MatchState, { icon?: Component; class: string }> = {
  waiting: { class: 'bg-card' },
  preparing: { icon: BellIcon, class: 'border-foreground/30 bg-accent' },
  playing: {
    icon: LiveIcon,
    class: 'border-success/50 bg-celebration text-celebration-foreground',
  },
  reported: {
    icon: ReportIcon,
    class: 'border-foreground bg-foreground text-white',
  },
  disputed: {
    icon: ConflictIcon,
    class: 'border-destructive/60 bg-alert text-alert-foreground',
  },
  over: {
    icon: CheckIcon,
    class: 'border-transparent bg-muted text-muted-foreground',
  },
}
const state = computed(() => STATES[matchState(props.match)])
</script>

<template>
  <span
    class="inline-flex h-6 min-w-9 items-center justify-center gap-1 rounded-[0.5rem] border px-1.5 text-[0.8125rem] font-bold tracking-tight whitespace-nowrap max-[23rem]:gap-0.5 max-[23rem]:px-1 max-[23rem]:text-[0.78rem] tabular-nums"
    :class="state.class"
  >
    <component :is="state.icon" v-if="state.icon" class="size-3.5 shrink-0" />
    {{ label }}
  </span>
</template>
