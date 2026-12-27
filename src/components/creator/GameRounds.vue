<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import ParticipantName from '@/components/common/ParticipantName.vue'
import ScoreDialog from '@/components/common/ScoreDialog.vue'
import { scoreLabel } from '@/components/common/labels'
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion'
import { useCreatorStore } from '@/stores/creator'
import type { Game, Match, Participant, Score } from '@/types/shared/competition'
import MatchBadge from './MatchBadge.vue'
import MatchCard from './MatchCard.vue'

const props = defineProps<{ game: Game; participants: Participant[]; placeLabel: string }>()

const creatorStore = useCreatorStore()

const byNumber = computed(() => new Map(props.participants.map((p) => [p.number, p])))
const members = (side: string[] = []) => side.flatMap((number) => byNumber.value.get(number) ?? [])

const rounds = computed(() =>
  props.game.rounds.map(({ matches }) => {
    const playing = new Set(matches.flatMap(({ sides }) => sides))
    const resting = props.game.sides.filter((_, side) => !playing.has(side))
    // More than one is left out only when sides were added later: that isn't a rest.
    return { matches, resting: resting.length === 1 ? resting : [] }
  }),
)

/** The first unfinished round, and any other with a match being played. */
const activeRounds = computed(() => {
  const current = props.game.rounds.findIndex(({ matches }) => matches.some(({ score }) => !score))
  return props.game.rounds.flatMap(({ matches }, index) =>
    index === current || matches.some(({ table }) => table !== null) ? [String(index)] : [],
  )
})
const openRounds = ref(activeRounds.value)

// Only the rounds that changed are touched: the rest stay as the creator left them.
watch(activeRounds, (active, previous) => {
  const kept = openRounds.value.filter(
    (round) => active.includes(round) || !previous.includes(round),
  )
  const added = active.filter((round) => !previous.includes(round))
  openRounds.value = [...new Set([...kept, ...added])]
})

const membersOf = (match: Match) => match.sides.map((side) => members(props.game.sides[side]))

const isScoring = ref(false)
const scoredId = ref<string>()
const scored = computed(() =>
  props.game.rounds.flatMap(({ matches }) => matches).find(({ id }) => id === scoredId.value),
)

const scoreDescription = computed(() => {
  const { score, reports: [first, second] = [] } = scored.value ?? {}
  if (score) return `Сейчас сохранён счёт ${scoreLabel(score)}. Очки пересчитаются сразу.`
  if (first && second) {
    return `Участники указали разный счёт: слева ${scoreLabel(first)}, справа ${scoreLabel(second)}. Выберите верный.`
  }
  const reported = first ?? second
  return reported
    ? `Одна из сторон указала ${scoreLabel(reported)}. После сохранения матч закончится.`
    : 'После сохранения матч закончится.'
})
const suggestedScore = computed(() => {
  const { score, reports: [first, second] = [] } = scored.value ?? {}
  return score ?? (first && second ? null : (first ?? second ?? null))
})

async function saveScore(score: Score) {
  if (!scored.value) return
  await creatorStore.setScore({ game: props.game.id, match: scored.value.id, score })
}

function openScore(match: Match) {
  scoredId.value = match.id
  isScoring.value = true
}
</script>

<template>
  <Accordion v-model="openRounds" type="multiple" class="rounded-md border px-3">
    <AccordionItem v-for="(round, index) in rounds" :key="index" :value="String(index)">
      <AccordionTrigger class="text-base hover:no-underline">
        <span class="flex min-w-0 gap-3">
          <span class="shrink-0">{{ index + 1 }} раунд</span>
          <span class="flex min-w-0 flex-wrap gap-1.5">
            <MatchBadge v-for="match in round.matches" :key="match.id" :match="match" />
          </span>
        </span>
      </AccordionTrigger>
      <AccordionContent class="grid gap-3">
        <ul class="grid gap-3">
          <li v-for="match in round.matches" :key="match.id">
            <MatchCard
              :match="match"
              :members="membersOf(match)"
              :place-label="placeLabel"
              :is-started="game.isStarted"
              @open="openScore(match)"
              @prepare="creatorStore.prepareMatch({ game: game.id, match: match.id })"
            />
          </li>
        </ul>
        <div v-for="side in round.resting" :key="side.join()" class="flex gap-2">
          <span class="text-muted-foreground">Отдыхает:</span>
          <span class="grid min-w-0 gap-1">
            <ParticipantName
              v-for="participant in members(side)"
              :key="participant.number"
              :participant="participant"
              size="sm"
            />
          </span>
        </div>
      </AccordionContent>
    </AccordionItem>
  </Accordion>
  <ScoreDialog
    v-if="scored"
    v-model:open="isScoring"
    :description="scoreDescription"
    :series="game.series"
    :members="membersOf(scored)"
    :score="suggestedScore"
    :saved="scored.score"
    :save="saveScore"
  />
</template>
