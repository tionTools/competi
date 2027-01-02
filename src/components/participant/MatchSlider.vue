<script setup lang="ts">
import CardSlider from './CardSlider.vue'
import MatchCard, { type MatchCardData } from './MatchCard.vue'

defineProps<{ cards: MatchCardData[] }>()
/** What the card has below the opponents, such as a button. */
defineSlots<{ default?: (scope: { card: MatchCardData; index: number }) => unknown }>()

/** The index of the card that is shown. */
const index = defineModel<number>({ required: true })
</script>

<template>
  <CardSlider v-model="index" :count="cards.length">
    <MatchCard
      v-for="(card, position) in cards"
      :key="card.id"
      :card="card"
      class="w-full shrink-0 snap-center"
    >
      <slot :card="card" :index="position" />
    </MatchCard>
  </CardSlider>
</template>
