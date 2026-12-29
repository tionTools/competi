<script setup lang="ts">
import { computed } from 'vue'
import ScoreDialog from '@/components/common/ScoreDialog.vue'
import { scoreLabel } from '@/components/common/labels'
import { useCreatorStore } from '@/stores/creator'
import type { Game, Match, Participant, Score } from '@/types/shared/competition'

const isOpen = defineModel<boolean>('open', { required: true })
const props = defineProps<{
  game: Game
  match: Match
  membersOf: (side: number) => Participant[]
}>()

const creatorStore = useCreatorStore()

const description = computed(() => {
  const { score, reports } = props.match
  const [first, second] = reports
  if (score) return `Сейчас сохранён счёт ${scoreLabel(score)}. Очки пересчитаются сразу.`
  if (first && second) {
    return `Участники указали разный счёт: слева ${scoreLabel(first)}, справа ${scoreLabel(second)}. Выберите верный.`
  }
  const reported = first ?? second
  return reported
    ? `Одна из сторон указала ${scoreLabel(reported)}. После сохранения матч закончится.`
    : 'После сохранения матч закончится.'
})
const suggested = computed(() => {
  const { score, reports } = props.match
  const [first, second] = reports
  return score ?? (first && second ? null : (first ?? second ?? null))
})

async function save(score: Score) {
  await creatorStore.setScore({ game: props.game.id, match: props.match.id, score })
}
</script>

<template>
  <ScoreDialog
    v-model:open="isOpen"
    :description="description"
    :series="game.series"
    :members="match.sides.map(membersOf)"
    :score="suggested"
    :saved="match.score"
    :save="save"
  />
</template>
