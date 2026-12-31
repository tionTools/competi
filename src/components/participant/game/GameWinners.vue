<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import cup from '@/assets/player/cup.svg'
import type { Participant } from '@/types/shared/competition'
import OwnMark from '@/components/common/OwnMark.vue'
import PlayerName from '@/components/common/PlayerName.vue'
import { pointsLabel, type Standing } from './standings'

const { t } = useI18n()

const props = defineProps<{
  /** Everyone who shares the first place. */
  winners: Standing[]
  isPair: boolean
  membersOf: (side: number) => Participant[]
}>()

const hasWon = computed(() => props.winners.some(({ isOwn }) => isOwn))
/** When the place is shared it follows the title, never broken in the middle. */
const title = computed(() => {
  if (props.winners.length > 1) {
    if (!hasWon.value) return t('gameView.theyShare')
    return t(props.isPair ? 'gameView.yourPairShares' : 'gameView.youShare')
  }
  if (hasWon.value) return t(props.isPair ? 'gameView.yourPairWon' : 'gameView.youWon')
  return t(props.isPair ? 'gameView.winnerPair' : 'gameView.winner')
})
const points = computed(() => {
  const label = pointsLabel(props.winners[0]?.points ?? 0)
  if (props.winners.length < 2) return label
  return t(props.isPair ? 'gameView.pointsEachPair' : 'gameView.pointsEach', { points: label })
})
</script>

<template>
  <section
    class="rounded-xl border border-celebration-border bg-celebration px-4 pt-2.5 pb-1 *:not-first:border-t *:not-first:border-celebration-border"
  >
    <div class="flex items-center justify-between gap-2 pb-1.5">
      <div class="min-w-0">
        <h3 class="heading text-[1.625rem] text-celebration-foreground">
          {{ title }}
          <span v-if="winners.length > 1" class="whitespace-nowrap">
            {{ t(hasWon ? 'gameView.firstPlaceWon' : 'gameView.firstPlace') }}
          </span>
        </h3>
        <p class="mt-1.5 font-bold">{{ points }}</p>
      </div>
      <img :src="cup" alt="" class="size-19 shrink-0 object-contain" />
    </div>
    <div
      v-for="winner in winners"
      :key="winner.side"
      class="flex items-center justify-between gap-2 py-2.5"
    >
      <div class="grid min-w-0 gap-2">
        <PlayerName
          v-for="player in membersOf(winner.side)"
          :key="player.number"
          :player="player"
        />
      </div>
      <OwnMark v-if="winner.isOwn" :is-pair="isPair" />
    </div>
  </section>
</template>
