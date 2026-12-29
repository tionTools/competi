<script setup lang="ts">
import { computed, type Component } from 'vue'
import ParticipantName from '@/components/common/ParticipantName.vue'
import { scoreLabel } from '@/components/common/labels'
import BellIcon from '@/components/icons/BellIcon.vue'
import CheckIcon from '@/components/icons/CheckIcon.vue'
import ClockIcon from '@/components/icons/ClockIcon.vue'
import ConflictIcon from '@/components/icons/ConflictIcon.vue'
import LiveIcon from '@/components/icons/LiveIcon.vue'
import { Button } from '@/components/ui/button'
import type { Match, Participant } from '@/types/shared/competition'
import { matchState, type MatchState } from './matchState'

const props = defineProps<{
  match: Match
  /** The participants of both sides, in the order of the match's sides. */
  members: Participant[][]
  /** What a table is called in this sport. */
  placeLabel: string
  /** Before the game starts the match has no state and can't be opened. */
  isStarted: boolean
  /** Where the card stands outside its round. */
  round?: number
}>()
defineEmits<{ open: []; prepare: [] }>()

const STYLES: Record<
  MatchState,
  { icon: Component; card: string; header: string; action: string }
> = {
  waiting: { icon: ClockIcon, card: 'bg-card', header: 'bg-muted/40', action: '' },
  preparing: { icon: BellIcon, card: 'bg-card', header: 'bg-accent', action: '' },
  playing: {
    icon: LiveIcon,
    card: 'border-success/50 bg-card',
    header: 'bg-celebration text-celebration-foreground',
    action: '',
  },
  reported: {
    icon: LiveIcon,
    card: 'border-foreground bg-card',
    header: 'bg-foreground/8',
    action: 'bg-foreground text-white active:bg-foreground/85',
  },
  disputed: {
    icon: LiveIcon,
    card: 'border-destructive bg-card',
    header: 'bg-alert',
    action: 'border-destructive bg-destructive text-white active:bg-destructive/85',
  },
  over: {
    icon: CheckIcon,
    card: 'bg-muted/40',
    header: 'bg-muted text-muted-foreground',
    action: 'border-input',
  },
}

const state = computed(() => matchState(props.match))
const style = computed(() => STYLES[state.value])

const label = computed(() => {
  if (state.value === 'over') return 'Закончен'
  if (props.match.table !== null) return `${props.placeLabel} ${props.match.table}`
  return props.match.isPrepared ? 'Готовятся' : 'Ожидает'
})

const action = computed(() => {
  if (state.value === 'over') return 'Изменить счёт'
  if (state.value === 'disputed') return 'Счёт не совпал'
  const reported = props.match.reports.find((score) => score)
  return reported ? `Подтвердить ${scoreLabel(reported)}` : 'Ввести счёт'
})

/** What each side has said, once either has. Null when there is nobody to wait for. */
const reports = computed(() => {
  if (state.value !== 'reported' && state.value !== 'disputed') return []
  return props.match.reports.map((score, index) => {
    if (score) return { icon: CheckIcon, text: `Указан счёт ${scoreLabel(score)}` }
    const canReport = props.members[index]?.some(({ isManual, hasLeft }) => !isManual && !hasLeft)
    return canReport ? { icon: ClockIcon, text: 'Счёт ещё не указан' } : null
  })
})

/** Someone has to be there to see the warning. */
const canPrepare = computed(
  () =>
    state.value === 'waiting' &&
    props.members.flat().some(({ isManual, hasLeft }) => !isManual && !hasLeft),
)
</script>

<template>
  <div
    class="relative isolate divide-y overflow-hidden rounded-xl border"
    :class="isStarted ? style.card : 'bg-card'"
  >
    <div
      v-if="isStarted"
      class="flex flex-wrap items-center justify-between gap-x-2 gap-y-1 py-1.5 pr-2 pl-3"
      :class="style.header"
    >
      <span class="flex min-h-9 items-center gap-2 font-bold whitespace-nowrap">
        <component :is="style.icon" class="size-5 shrink-0" />
        {{ label }}
        <span v-if="round" class="text-[0.9375rem] font-normal">{{ round }} раунд</span>
      </span>
      <Button
        type="button"
        variant="outline"
        class="ml-auto px-2.5 text-[0.9375rem] text-foreground after:absolute after:inset-0"
        :class="style.action"
        @click="$emit('open')"
      >
        <ConflictIcon v-if="state === 'disputed'" class="size-4.5" />
        {{ action }}
      </Button>
    </div>
    <p
      v-if="!isStarted && match.plannedTable !== null"
      class="flex min-h-10 items-center bg-celebration px-3 font-bold text-celebration-foreground"
    >
      {{ placeLabel }} {{ match.plannedTable }}
    </p>
    <div
      v-for="(side, index) in match.sides"
      :key="side"
      class="flex min-h-10 items-center gap-2 py-1.5 pr-3 pl-2"
    >
      <span class="w-6 shrink-0 text-center text-[0.9375rem] text-muted-foreground tabular-nums">
        {{ side + 1 }}
      </span>
      <span class="grid min-w-0 flex-1 gap-1">
        <ParticipantName
          v-for="participant in members[index]"
          :key="participant.number"
          :participant="participant"
          is-in-game
          class="font-bold"
        />
        <span
          v-if="reports[index]"
          class="flex items-center gap-1.5 text-[0.9375rem] text-muted-foreground"
        >
          <component :is="reports[index].icon" class="size-4 shrink-0" />
          {{ reports[index].text }}
        </span>
      </span>
      <span v-if="match.score" class="min-w-6 text-right text-xl font-bold tabular-nums">
        {{ match.score[index] }}
      </span>
    </div>
    <Button
      v-if="isStarted && canPrepare"
      type="button"
      variant="ghost"
      class="relative z-10 w-full rounded-none text-[0.9375rem] -outline-offset-3"
      @click="$emit('prepare')"
    >
      <BellIcon class="size-5" />
      Подготовка
    </Button>
  </div>
</template>
