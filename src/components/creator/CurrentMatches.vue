<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import type { Game, Match, Participant, Sport } from '@/types/shared/competition'
import MatchCard from './MatchCard.vue'

const props = defineProps<{
  game: Game
  membersOf: (side: number) => Participant[]
  sport: Sport
}>()
defineEmits<{ open: [match: Match] }>()

const { t } = useI18n()

/** By table: the next match takes the place of the one that has ended, and the rest don't move. */
const matches = computed(() =>
  props.game.rounds
    .flatMap(({ matches }, index) =>
      matches.flatMap((match) =>
        match.table === null ? [] : [{ match, table: match.table, round: index + 1 }],
      ),
    )
    .sort((a, b) => a.table - b.table),
)
</script>

<template>
  <section v-if="matches.length > 0">
    <h3 class="text-[1.0625rem] font-bold">{{ t('game.playingNow') }}</h3>
    <ul class="mt-2.5 grid gap-2.5">
      <li v-for="{ match, round } in matches" :key="match.id">
        <MatchCard
          :match="match"
          :members="match.sides.map(membersOf)"
          :sport="sport"
          :round="round"
          is-started
          @open="$emit('open', match)"
        />
      </li>
    </ul>
  </section>
</template>
