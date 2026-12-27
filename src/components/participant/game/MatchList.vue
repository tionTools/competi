<script setup lang="ts">
import { computed } from 'vue'
import { PLACE_LABELS } from '@/components/common/sports'
import NextIcon from '@/components/icons/NextIcon.vue'
import type { Participant, Sport } from '@/types/shared/competition'
import PlayerName from './PlayerName.vue'
import { outcomeOf, type SideMatch } from './sideMatches'
import type { Standing } from './standings'

const props = defineProps<{
  matches: SideMatch[]
  /** Whose matches they are. */
  standing: Standing
  /** The side of whoever is looking. */
  ownSide?: number
  sport: Sport
  isPair: boolean
  membersOf: (side: number) => Participant[]
}>()
defineEmits<{ open: [match: SideMatch] }>()

const hint = computed(() => {
  if (props.standing.isOwn) return 'Сначала ваш счёт'
  return `Сначала счёт ${props.isPair ? 'выбранной пары' : 'выбранного участника'}`
})

const rows = computed(() =>
  props.matches.map((match) => {
    const { side, opponent, table, score, isForfeit } = match
    if (table !== null) {
      const isOwn = side === props.ownSide || opponent === props.ownSide
      return {
        match,
        isPlaying: true,
        isWon: false,
        value: isOwn ? 'Играете' : 'Играют',
        label: `${PLACE_LABELS[props.sport].one} ${table}`,
      }
    }
    if (score) return { match, isPlaying: false, ...outcomeOf({ score, isForfeit }) }
    return { match, isPlaying: false, isWon: false, value: '', label: 'Впереди' }
  }),
)
</script>

<template>
  <div class="overflow-hidden rounded-xl border bg-card">
    <p class="bg-muted/40 px-3.5 py-2.75 leading-snug text-muted-foreground">{{ hint }}</p>
    <ul>
      <li v-for="{ match, isPlaying, isWon, value, label } in rows" :key="match.opponent">
        <button
          type="button"
          class="flex min-h-19 w-full items-center gap-2 border-t py-2.75 pr-2 pl-3.5 text-left max-[22.5rem]:pl-2.5 outline-offset-[-3px] focus-visible:outline-3 focus-visible:outline-ring active:bg-accent"
          @click="$emit('open', match)"
        >
          <span class="grid min-w-0 flex-1 gap-2">
            <PlayerName
              v-for="player in membersOf(match.opponent)"
              :key="player.number"
              :player="player"
            />
          </span>
          <span
            v-if="isPlaying"
            class="shrink-0 rounded-md bg-accent px-2 py-1.25 text-right leading-tight font-bold"
          >
            <span class="block text-[0.9375rem]">{{ value }}</span>
            <span class="block text-lg/tight">{{ label }}</span>
          </span>
          <span v-else class="shrink-0 text-right text-[0.9375rem]/tight text-muted-foreground">
            <span
              v-if="value"
              class="block text-[1.375rem]/tight font-bold tabular-nums"
              :class="isWon ? 'text-celebration-foreground' : 'text-foreground'"
            >
              {{ value }}
            </span>
            {{ label }}
          </span>
          <NextIcon class="size-4.5 shrink-0 text-muted-foreground max-[22.5rem]:hidden" />
        </button>
      </li>
    </ul>
  </div>
</template>
