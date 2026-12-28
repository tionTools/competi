<script setup lang="ts">
import { computed } from 'vue'
import cup from '@/assets/player/cup.svg'
import type { Participant } from '@/types/shared/competition'
import OwnMark from '@/components/common/OwnMark.vue'
import PlayerName from '@/components/common/PlayerName.vue'
import { pointsLabel, type Standing } from './standings'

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
    if (!hasWon.value) return 'Делят'
    return props.isPair ? 'Ваша пара делит' : 'Вы делите'
  }
  if (hasWon.value) return props.isPair ? 'Ваша пара победила!' : 'Вы победили!'
  return props.isPair ? 'Пара-победитель' : 'Победитель'
})
const points = computed(() => {
  const label = pointsLabel(props.winners[0]?.points ?? 0)
  if (props.winners.length < 2) return label
  return `${label} у ${props.isPair ? 'каждой пары' : 'каждого'}`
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
            1-е место{{ hasWon ? '!' : '' }}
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
