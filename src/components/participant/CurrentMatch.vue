<script setup lang="ts">
import { computed, ref } from 'vue'
import ParticipantName from '@/components/participant/common/ParticipantName.vue'
import ScoreDialog from '@/components/participant/common/ScoreDialog.vue'
import { Button } from '@/components/participant/ui/button'
import { useSportRules } from '@/sports/rules'
import { useParticipantStore } from '@/stores/participant'
import type { Score } from '@/types/shared/competition'
import type { ParticipantMatch } from '@/types/shared/participation'

const props = defineProps<{ match: ParticipantMatch; gameLabel: string }>()

const rules = useSportRules()
const participantStore = useParticipantStore()
const isScoring = ref(false)

const teams = computed(() => {
  const { own, opponents } = props.match
  const isPair = own.length > 1
  return [
    ...(isPair ? [{ label: 'Ваша пара', members: own }] : []),
    { label: isPair ? 'Соперники' : 'Соперник', members: opponents },
  ]
})

const scoreAction = computed(() => {
  const { ownReport, opponentReport } = props.match
  if (!ownReport) return 'Ввести счёт'
  return opponentReport ? 'Исправить счёт' : 'Изменить счёт'
})

const report = (score: Score) =>
  participantStore.reportScore({ game: props.match.game, match: props.match.match, score })
</script>

<template>
  <div v-for="{ label, members } in teams" :key="label" class="grid justify-items-center gap-1">
    <h3>{{ label }}</h3>
    <ParticipantName
      v-for="participant in members"
      :key="participant.number"
      :participant="participant"
      size="lg"
      class="max-w-full font-semibold"
    />
  </div>
  <p>{{ gameLabel }}, {{ rules.series[match.series]?.label.toLowerCase() }}</p>

  <template v-if="match.table !== null">
    <Button
      type="button"
      size="lg"
      class="text-lg"
      :variant="match.ownReport && !match.opponentReport ? 'outline' : 'default'"
      @click="isScoring = true"
    >
      {{ scoreAction }}
    </Button>
    <ScoreDialog
      v-model:open="isScoring"
      description="Сколько матчей выиграли вы и сколько соперник."
      :series="match.series"
      :members="[match.own, match.opponents]"
      :score="match.ownReport"
      :save="report"
    />
  </template>
</template>
