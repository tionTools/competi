<script setup lang="ts">
import { useTitle, watchDebounced } from '@vueuse/core'
import { computed, ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import { SITE } from '@/components/common/labels'
import { outcomeOf } from '@/components/common/sideMatches'
import { useSportRules } from '@/sports/rules'
import { useParticipantStore } from '@/stores/participant'
import type { Participation } from '@/types/shared/participation'
import CardSlider from './CardSlider.vue'
import CurrentStatus from './CurrentStatus.vue'
import TrophyIcon from '@/components/icons/TrophyIcon.vue'
import { Button } from '@/components/ui/button'
import { gameEndOf } from './gameEnd'
import GameLine from './GameLine.vue'
import MatchCard, { type MatchCardData } from './MatchCard.vue'
import MatchDial, { type DialStep } from './MatchDial.vue'
import {
  activeIndex,
  dialState,
  matchSequence,
  stepsOf,
  type SequencedMatch,
} from './matchSequence'
import { aheadStatus, gameStatus, participantStatus, startStatus, summonsTitle } from './status'
import StatusCard from './StatusCard.vue'
import SummonsDialog from './SummonsDialog.vue'
import VictoryScreen from './victory/VictoryScreen.vue'
import { currentMatch } from './roadmap'

const SHOW_DELAY = 300

const { t } = useI18n()

const props = defineProps<{ participation: Participation; gameLabels: Map<string, string> }>()
const emit = defineEmits<{
  openTable: []
  /** Another match is shown, of this game. */
  show: [game: string]
}>()

const rules = useSportRules()
const participantStore = useParticipantStore()

function resultOf(match: Parameters<typeof outcomeOf>[0]): 'won' | 'lost' | 'draw' {
  const [own, other] = match.score
  return outcomeOf(match).isWon ? 'won' : own < other ? 'lost' : 'draw'
}

const sequence = computed(() => matchSequence(props.participation))
const state = computed(() => dialState(props.participation))
const steps = computed(() =>
  stepsOf(
    sequence.value.map((match, position, all) => ({
      ...match,
      /** The first one of a game that has not started. */
      isWaiting: !match.game.isStarted && all[position - 1]?.game.id !== match.game.id,
    })),
  ),
)
/** When all is played, the last step: the results. */
const active = computed(() => {
  if (state.value === 'over') return steps.value.length - 1
  const match = sequence.value[activeIndex(sequence.value)]
  return steps.value.findIndex(
    (step) =>
      step.kind === 'match' && step.match.id === match?.id && step.match.game.id === match.game.id,
  )
})
const dial = computed(() =>
  steps.value.map((step): DialStep => {
    if (step.kind === 'match') {
      const { id, score, isForfeit, isWaiting } = step.match
      return { id, isWaiting, result: score ? resultOf({ score, isForfeit }) : undefined }
    }
    const isKnown =
      step.kind === 'all'
        ? state.value === 'over'
        : !!gameEndOf(step.game, props.participation.number)
    return { id: step.kind, summary: step.kind, result: isKnown ? 'known' : undefined }
  }),
)
const index = ref(active.value)
watch([active, state], () => (index.value = active.value))
// Once the cards have stopped: what is below is heavy enough to make the swipe stutter.
watchDebounced(
  index,
  (shown) => {
    const step = steps.value[shown]
    if (step && step.kind !== 'all') {
      emit('show', step.kind === 'game' ? step.game.id : step.match.game.id)
    }
  },
  { debounce: SHOW_DELAY },
)

const people = computed(
  () => new Map(props.participation.participants.map((one) => [one.number, one])),
)

function cardOf({ id, game, opponent, score, isForfeit }: SequencedMatch): MatchCardData {
  const opponents = (game.sides[opponent] ?? []).flatMap((number) => people.value.get(number) ?? [])
  if (!score) {
    return {
      id,
      tone: 'ahead',
      title: props.gameLabels.get(game.id) ?? '',
      text: rules.value ? t(`${rules.value.series[game.series]?.texts}.label`) : '',
      opponents,
    }
  }
  const gameLine = { label: props.gameLabels.get(game.id) ?? '', series: game.series }
  const { label, value } = outcomeOf({ score, isForfeit })
  return {
    id,
    tone: resultOf({ score, isForfeit }),
    title: label,
    game: gameLine,
    score: value,
    opponents,
  }
}

/** The card of the current status keeps its key, so that it moves on to the next match instead of being made anew. */
const cards = computed(() =>
  steps.value.map((step, position) => {
    if (position === active.value) return { key: 'current' }
    if (step.kind === 'all') return { key: 'all', status: aheadStatus('all') }
    if (step.kind === 'game') {
      const { id, series } = step.game
      return {
        key: id,
        status: gameStatus(step.game, props.participation.number),
        game: { label: props.gameLabels.get(id) ?? '', series },
        isWon: !!gameEndOf(step.game, props.participation.number)?.isWon,
      }
    }
    const { match } = step
    const key = `${match.game.id}-${match.id}`
    return match.isWaiting
      ? { key, status: startStatus(props.participation) }
      : { key, card: cardOf(match) }
  }),
)

const celebratedGame = ref('')
const isCelebrating = ref(false)

function celebrate(game = '') {
  celebratedGame.value = game
  isCelebrating.value = true
}

/** Nothing may cover a call to a table or a message from the creator. */
watch(
  () => !!currentMatch(props.participation) || !!participantStore.summons,
  (called) => {
    if (called) isCelebrating.value = false
  },
)

const pageTitle = computed(() =>
  participantStore.summons
    ? summonsTitle(participantStore.summons.summons, props.participation.sport)
    : participantStatus(props.participation).title,
)
useTitle(() => `${pageTitle.value} · ${SITE}`, { restoreOnUnmount: () => SITE })
</script>

<template>
  <div class="grid grid-cols-[minmax(0,1fr)] gap-5">
    <template v-if="steps.length > 0">
      <MatchDial v-model="index" :steps="dial" :current="active" :state="state" />
      <CardSlider
        v-model="index"
        :count="cards.length"
        is-fitted
        :is-locked="state === 'asking' || state === 'waiting'"
      >
        <template v-for="{ key, card, status, game, isWon } in cards" :key="key">
          <MatchCard v-if="card" :card="card" class="w-full shrink-0 snap-center" />
          <StatusCard v-else-if="status" :status="status" class="w-full shrink-0 snap-center">
            <template v-if="game" #overline><GameLine v-bind="game" /></template>
            <div v-if="isWon" class="px-4 pt-2 pb-4.5">
              <Button type="button" size="lg" class="w-full" @click="celebrate(game?.label)">
                <TrophyIcon class="size-5" />
                {{ t('gameEnd.celebrate') }}
              </Button>
            </div>
          </StatusCard>
          <CurrentStatus
            v-else
            class="w-full shrink-0 snap-center"
            :participation="participation"
            :game-labels="gameLabels"
            @open-table="emit('openTable')"
            @celebrate="celebrate(gameLabels.get(participation.games[0]?.id ?? ''))"
          />
        </template>
      </CardSlider>
    </template>
    <CurrentStatus
      v-else
      :participation="participation"
      :game-labels="gameLabels"
      @open-table="emit('openTable')"
    />
    <VictoryScreen
      v-model:open="isCelebrating"
      :title="t('gameEnd.won')"
      :text="t('gameEnd.celebration', { game: celebratedGame })"
    />
    <SummonsDialog :sport="participation.sport" />
  </div>
</template>
