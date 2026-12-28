<script setup lang="ts">
import { BellRing } from '@lucide/vue'
import { computed } from 'vue'
import ParticipantName from '@/components/common/ParticipantName.vue'
import { scoreLabel } from '@/components/common/labels'
import { Button } from '@/components/ui/button'
import type { Match, Participant } from '@/types/shared/competition'

const props = defineProps<{
  match: Match
  /** The participants of both sides, in the order of the match's sides. */
  members: Participant[][]
  /** What a table is called in this sport. */
  placeLabel: string
  /** Before the game starts the match has no state and can't be opened. */
  isStarted: boolean
}>()
defineEmits<{ open: []; prepare: [] }>()

const isPlaying = computed(() => props.match.table !== null)
const state = computed(() => {
  if (props.match.score) return 'Закончен'
  if (isPlaying.value) return `${props.placeLabel} ${props.match.table}`
  return props.match.isPrepared ? 'Готовятся' : 'Ожидает'
})

/** Someone has to be there to see the warning. */
const canPrepare = computed(
  () =>
    !isPlaying.value &&
    !props.match.score &&
    !props.match.isPrepared &&
    props.members.flat().some(({ isManual, hasLeft }) => !isManual && !hasLeft),
)

const isDisputed = computed(() => props.match.reports.every((score) => score))
const action = computed(() => {
  if (props.match.score) return 'Изменить счёт'
  if (isDisputed.value) return 'Счёт не совпал'
  const reported = props.match.reports.find((score) => score)
  return reported ? `Подтвердить ${scoreLabel(reported)}` : 'Ввести счёт'
})
const isReported = computed(() => props.match.reports.some((score) => score))
</script>

<template>
  <div
    class="relative isolate divide-y rounded-md border text-left font-medium has-focus-visible:ring-3 has-focus-visible:ring-ring/50"
    :class="{
      'border-success bg-success/10': isPlaying,
      'bg-muted text-muted-foreground': match.score,
    }"
  >
    <div v-if="isStarted" class="flex items-center justify-between gap-2 px-3 py-2 text-xs">
      <span :class="isPlaying ? 'font-semibold' : 'font-normal text-muted-foreground'">
        {{ state }}
      </span>
      <button
        type="button"
        class="underline underline-offset-4 outline-none after:absolute after:inset-0"
        :class="{
          'font-normal text-muted-foreground': !isReported,
          'font-semibold': isReported,
          'text-destructive': isDisputed,
        }"
        @click="$emit('open')"
      >
        {{ action }}
      </button>
    </div>
    <div v-for="(side, index) in match.sides" :key="side" class="flex items-center gap-3 px-3 py-2">
      <span class="min-w-4 text-center font-normal text-muted-foreground tabular-nums">
        {{ side + 1 }}
      </span>
      <span class="grid min-w-0 flex-1 gap-1">
        <ParticipantName
          v-for="participant in members[index]"
          :key="participant.number"
          :participant="participant"
          size="sm"
        />
      </span>
      <span v-if="match.score" class="text-base font-semibold text-foreground tabular-nums">
        {{ match.score[index] }}
      </span>
    </div>
    <div v-if="isStarted && canPrepare" class="p-2">
      <Button
        type="button"
        variant="ghost"
        size="sm"
        class="relative z-10 w-full"
        @click="$emit('prepare')"
      >
        <BellRing /> Подготовка
      </Button>
    </div>
  </div>
</template>
