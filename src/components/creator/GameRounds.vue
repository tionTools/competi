<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import ParticipantName from '@/components/common/ParticipantName.vue'
import ChevronIcon from '@/components/icons/ChevronIcon.vue'
import RestIcon from '@/components/icons/RestIcon.vue'
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion'
import { useCreatorStore } from '@/stores/creator'
import type { Game, Match, Participant, Sport } from '@/types/shared/competition'
import MatchBadge from './MatchBadge.vue'
import MatchCard from './MatchCard.vue'

const props = defineProps<{
  game: Game
  membersOf: (side: number) => Participant[]
  sport: Sport
}>()
defineEmits<{ open: [match: Match] }>()

const { t } = useI18n()

const creatorStore = useCreatorStore()

const rounds = computed(() =>
  props.game.rounds.map(({ matches }) => {
    const playing = new Set(matches.flatMap(({ sides }) => sides))
    const resting = props.game.sides.flatMap((_, side) => (playing.has(side) ? [] : [side]))
    // More than one is left out only when sides were added later: that isn't a rest.
    return { matches, resting: resting.length === 1 ? resting : [] }
  }),
)

/** Open only until the start, to check the draw: then the matches being played stand above the table. */
const openRounds = ref(props.game.isStarted ? [] : ['0'])
watch(
  () => props.game.isStarted,
  () => (openRounds.value = []),
)
</script>

<template>
  <Accordion v-model="openRounds" type="multiple">
    <AccordionItem v-for="(round, index) in rounds" :key="index" :value="String(index)">
      <AccordionTrigger
        class="min-h-14.5 items-center gap-2 py-3 text-[1.0625rem] hover:no-underline"
      >
        <span class="flex min-w-0 items-center gap-2.5 max-[23rem]:gap-1.5">
          <span class="shrink-0 font-bold">{{ t('game.round', { round: index + 1 }) }}</span>
          <span class="flex min-w-0 flex-wrap gap-1">
            <MatchBadge v-for="match in round.matches" :key="match.id" :match="match" />
          </span>
        </span>
        <template #icon>
          <ChevronIcon class="size-5 shrink-0 transition-transform duration-200" />
        </template>
      </AccordionTrigger>
      <AccordionContent class="grid gap-2.5">
        <ul class="grid gap-2.5">
          <li v-for="match in round.matches" :key="match.id">
            <MatchCard
              :match="match"
              :members="match.sides.map(membersOf)"
              :sport="sport"
              :is-started="game.isStarted"
              @open="$emit('open', match)"
              @prepare="creatorStore.prepareMatch({ game: game.id, match: match.id })"
            />
          </li>
        </ul>
        <div
          v-for="side in round.resting"
          :key="side"
          class="flex items-start gap-2 text-[0.9375rem]"
        >
          <span class="flex min-h-6.5 shrink-0 items-center gap-1.5 text-muted-foreground">
            <RestIcon class="size-5" />
            {{ t('game.resting') }}
          </span>
          <span class="grid min-w-0 gap-1">
            <ParticipantName
              v-for="participant in membersOf(side)"
              :key="participant.number"
              :participant="participant"
              is-whole
              class="font-bold"
            />
          </span>
        </div>
      </AccordionContent>
    </AccordionItem>
  </Accordion>
</template>
