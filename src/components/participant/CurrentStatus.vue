<script setup lang="ts">
import { Table2 } from '@lucide/vue'
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import TrophyIcon from '@/components/icons/TrophyIcon.vue'
import { Button } from '@/components/ui/button'
import type { Participation } from '@/types/shared/participation'
import CurrentMatch from './CurrentMatch.vue'
import GameLine from './GameLine.vue'
import MatchPartner from './MatchPartner.vue'
import { gameEndOf } from './gameEnd'
import { currentMatch, currentStep } from './roadmap'
import { participantStatus } from './status'
import StatusCard from './StatusCard.vue'

const { t } = useI18n()

const props = defineProps<{ participation: Participation; gameLabels: Map<string, string> }>()
const emit = defineEmits<{ openTable: []; celebrate: [] }>()

const match = computed(() => currentMatch(props.participation))
/** Not when the scores differ: that card is about the scores alone. */
const partners = computed(() =>
  match.value && !(match.value.ownReport && match.value.opponentReport)
    ? match.value.own.filter(({ number }) => number !== props.participation.number)
    : [],
)
/** With several games there is no telling which table is meant: the text sends to the tabs instead. */
const hasTableButton = computed(
  () => currentStep(props.participation) === 'played' && props.participation.games.length === 1,
)
/** The only game's result is this very card. */
const hasWon = computed(() => {
  const [game] = props.participation.games
  return hasTableButton.value && !!game && !!gameEndOf(game, props.participation.number)?.isWon
})
const status = computed(() => participantStatus(props.participation))
</script>

<template>
  <StatusCard :status="status">
    <template v-if="match" #overline>
      <GameLine :label="gameLabels.get(match.game) ?? ''" :series="match.series" />
    </template>
    <template #partner>
      <MatchPartner v-for="partner in partners" :key="partner.number" :partner="partner" />
    </template>
    <CurrentMatch v-if="match" :key="`${match.game}-${match.match}`" :match="match" />
    <div v-if="hasTableButton" class="grid gap-3 px-4 pt-2 pb-4.5">
      <Button v-if="hasWon" type="button" size="lg" class="w-full" @click="emit('celebrate')">
        <TrophyIcon class="size-5" />
        {{ t('gameEnd.celebrate') }}
      </Button>
      <Button type="button" size="lg" variant="outline" class="w-full" @click="emit('openTable')">
        <Table2 class="size-5" />
        {{ t('participation.openTable') }}
      </Button>
    </div>
  </StatusCard>
</template>
