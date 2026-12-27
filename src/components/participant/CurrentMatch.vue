<script setup lang="ts">
import { computed, ref } from 'vue'
import ParticipantName from '@/components/common/ParticipantName.vue'
import ScoreDialog from '@/components/common/ScoreDialog.vue'
import { scoreLabel } from '@/components/common/labels'
import { PLACE_LABELS } from '@/components/common/sports'
import { Button } from '@/components/ui/button'
import { useSportRules } from '@/sports/rules'
import { useParticipantStore } from '@/stores/participant'
import type { Score, Sport } from '@/types/shared/competition'
import type { ParticipantMatch } from '@/types/shared/participation'

const props = defineProps<{ match: ParticipantMatch; gameLabel: string; sport: Sport }>()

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

/** Nobody on the other side has a phone to report from. */
const isReportedByCreator = computed(() =>
  props.match.opponents.every(({ isManual, hasLeft }) => isManual || hasLeft),
)

const reportStatus = computed(() => {
  const { own, ownReport, opponentReport } = props.match
  const reporter = own.length > 1 ? 'Ваша пара указала' : 'Вы указали'
  if (!ownReport) return opponentReport && 'Соперник уже указал счёт. Укажите и вы.'
  const sent = `${reporter} ${scoreLabel(ownReport)}.`
  if (opponentReport) {
    return `${sent} Соперник указал ${scoreLabel(opponentReport)}. Исправьте счёт или немного подождите.`
  }
  return isReportedByCreator.value
    ? `${sent} Счёт скоро подтвердят.`
    : `${sent} Ждём счёт от соперника.`
})

const report = (score: Score) =>
  participantStore.reportScore({ game: props.match.game, match: props.match.match, score })
</script>

<template>
  <section
    class="grid gap-5 rounded-xl border p-5"
    :class="{ 'border-success bg-success/10': match.table !== null }"
  >
    <div class="grid gap-1 text-center">
      <p class="text-sm font-medium">{{ gameLabel }}</p>
      <h2 class="text-2xl font-semibold">
        {{ match.table === null ? 'Приготовьтесь' : `${PLACE_LABELS[sport].one} ${match.table}` }}
      </h2>
      <p class="text-muted-foreground">
        {{ match.table === null ? 'Скоро ваш матч' : rules.series[match.series]?.label }}
      </p>
    </div>

    <div v-for="{ label, members } in teams" :key="label" class="grid justify-items-center gap-1">
      <h3 class="text-sm text-muted-foreground">{{ label }}</h3>
      <ParticipantName
        v-for="participant in members"
        :key="participant.number"
        :participant="participant"
        class="max-w-full font-medium"
      />
    </div>

    <template v-if="match.table !== null">
      <p v-if="reportStatus" role="status" class="text-center text-sm">{{ reportStatus }}</p>
      <Button
        type="button"
        size="lg"
        :variant="match.ownReport ? 'outline' : 'default'"
        @click="isScoring = true"
      >
        {{ match.ownReport ? 'Изменить счёт' : 'Ввести счёт' }}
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
  </section>
</template>
