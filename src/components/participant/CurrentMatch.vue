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
import { Skeleton } from '@/components/ui/skeleton'
import { useSportRules } from '@/sports/rules'
import { useParticipantStore } from '@/stores/participant'
import type { Score } from '@/types/shared/competition'
import type { ParticipantMatch } from '@/types/shared/participation'

const props = defineProps<{ match: ParticipantMatch; gameLabel: string }>()

const { t } = useI18n()

const rules = useSportRules()
const participantStore = useParticipantStore()
const isScoring = ref(false)

/** With a score to confirm, who the opponent was no longer matters. */
const isReported = computed(() => !!props.match.ownReport)
const isDisputed = computed(() => isReported.value && !!props.match.opponentReport)

const people = computed(() => {
  const { own, opponents } = props.match
  const number = participantStore.participation?.number
  const partners = own.filter((member) => member.number !== number)
  return [
    ...partners.map((member) => ({ member, role: t('ownMatch.partner') })),
    ...opponents.map((member, index) => ({
      member,
      role: index > 0 ? '' : opponents.length > 1 ? t('match.opponents') : t('ownMatch.opponent'),
    })),
  ]
})

const scoreDescription = computed(() => {
  const { ownReport, opponents } = props.match
  if (ownReport) return t('ownMatch.saved', { score: scoreLabel(ownReport) })
  return t(opponents.length > 1 ? 'ownMatch.orderMany' : 'ownMatch.orderOne')
})

const report = (score: Score) =>
  participantStore.reportScore({ game: props.match.game, match: props.match.match, score })
</script>

<template>
  <div class="grid gap-4 px-4 pb-4.5" :class="!isReported && 'bg-card pt-3.5'">
    <div v-if="!isReported" class="grid gap-3">
      <p class="text-muted-foreground">
        {{ gameLabel }} ·
        <Skeleton v-if="!rules" class="inline-block h-4 w-28 align-middle" />
        <template v-else>{{ t(`${rules.series[match.series]?.texts}.inText`) }}</template>
      </p>
      <div v-for="{ member, role } in people" :key="member.number" class="flex items-center gap-3">
        <Badge :color="participantColor(member.number)" class="size-10.5 text-xl font-bold">
          {{ member.number }}
        </Badge>
        <p class="min-w-0 text-[1.0625rem]/snug font-bold wrap-anywhere">
          <span v-if="role" class="block text-base/snug font-normal text-muted-foreground">
            {{ role }}
          </span>
          {{ participantName(member) }}
        </p>
      </div>
    </div>

    <template v-if="match.table !== null">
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
    </template>
  </div>
</template>
