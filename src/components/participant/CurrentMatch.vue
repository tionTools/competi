<script setup lang="ts">
import { computed, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { participantName, scoreLabel } from '@/components/common/labels'
import { participantColor } from '@/components/common/participantColor'
import ScoreDialog from '@/components/common/ScoreDialog.vue'
import EditIcon from '@/components/icons/EditIcon.vue'
import ScorecardIcon from '@/components/icons/ScorecardIcon.vue'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { useParticipantStore } from '@/stores/participant'
import type { Score } from '@/types/shared/competition'
import type { ParticipantMatch } from '@/types/shared/participation'
import { isReportedByCreator } from './status'

const props = defineProps<{ match: ParticipantMatch }>()

const { t } = useI18n()

const participantStore = useParticipantStore()
const isScoring = ref(false)

/** With a score entered, what is being waited for is there instead of the opponents. */
const isReported = computed(() => !!props.match.ownReport)
const isDisputed = computed(() => isReported.value && !!props.match.opponentReport)

const scoreDescription = computed(() => {
  const { ownReport, opponents } = props.match
  if (ownReport) return t('ownMatch.saved', { score: scoreLabel(ownReport) })
  return t(opponents.length > 1 ? 'ownMatch.orderMany' : 'ownMatch.orderOne')
})

const report = (score: Score) =>
  participantStore.reportScore({ game: props.match.game, match: props.match.match, score })
</script>

<template>
  <div class="grid gap-4 px-4 pb-4.5" :class="!isDisputed && 'bg-card pt-3.5'">
    <div v-if="!isReported" class="grid gap-3">
      <div v-for="member in match.opponents" :key="member.number" class="flex items-center gap-3">
        <Badge :color="participantColor(member.number)" class="size-10.5 text-xl font-bold">
          {{ member.number }}
        </Badge>
        <p class="min-w-0 text-[1.0625rem]/snug font-bold wrap-anywhere">
          <span
            v-if="match.opponents.length === 1"
            class="block text-base/snug font-normal text-muted-foreground"
          >
            {{ t('ownMatch.opponent') }}
          </span>
          {{ participantName(member) }}
        </p>
      </div>
    </div>

    <p
      v-else-if="!isDisputed"
      class="flex min-h-10.5 items-center text-[1.0625rem]/snug font-bold text-pretty"
    >
      {{
        t(isReportedByCreator(match) ? 'status.waitingForOrganizer' : 'status.waitingForOpponent')
      }}
    </p>

    <Button
      type="button"
      size="lg"
      class="w-full"
      :variant="isReported && !isDisputed ? 'outline' : 'default'"
      @click="isScoring = true"
    >
      <component :is="isReported ? EditIcon : ScorecardIcon" class="size-6" />
      {{ t(isReported ? 'ownMatch.correct' : 'match.enterScore') }}
    </Button>
    <ScoreDialog
      v-model:open="isScoring"
      :description="scoreDescription"
      :series="match.series"
      :members="[match.own, match.opponents]"
      :score="match.ownReport"
      :saved="match.ownReport"
      is-own
      :save="report"
    />
  </div>
</template>
