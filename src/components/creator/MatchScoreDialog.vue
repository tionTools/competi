<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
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

const { t } = useI18n()

const creatorStore = useCreatorStore()

const description = computed(() => {
  const { score, reports } = props.match
  const [first, second] = reports
  if (score) return t('match.saved', { score: scoreLabel(score) })
  if (first && second) {
    return t('match.differ', { first: scoreLabel(first), second: scoreLabel(second) })
  }
  const reported = first ?? second
  return reported ? t('match.oneReported', { score: scoreLabel(reported) }) : t('match.endsOnSave')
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
