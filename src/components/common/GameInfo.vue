<script setup lang="ts">
import { computed } from 'vue'
import BookIcon from '@/components/icons/BookIcon.vue'
import TrophyIcon from '@/components/icons/TrophyIcon.vue'
import { Skeleton } from '@/components/ui/skeleton'
import { plural } from '@/lib/plural'
import { useSportRules } from '@/sports/rules'
import type { Game, Participant, Sport } from '@/types/shared/competition'
import { GAME_FORMATS } from './gameFormats'
import { gameProgress } from './gameProgress'
import ParticipantName from './ParticipantName.vue'
import { placesLabel } from './sports'

// In the line of facts each has its divider on the left; the one that starts a line is clipped away.
const props = defineProps<{ game: Game; sport: Sport; participants: Participant[] }>()

const rules = useSportRules()
const series = computed(() => rules.value?.series[props.game.series])
const progress = computed(() => gameProgress(props.game))
const winners = computed(() =>
  progress.value.winners.map((side) =>
    side.flatMap((number) => props.participants.find((p) => p.number === number) ?? []),
  ),
)
</script>

<template>
  <section class="rounded-xl border bg-card p-4">
    <div class="flex items-start justify-between gap-2">
      <div class="min-w-0">
        <h2 class="text-[1.1875rem]/snug font-bold">
          {{ GAME_FORMATS[game.format].description }} игра
        </h2>
        <div class="mt-0.5 overflow-x-clip text-[0.9375rem]/snug text-muted-foreground">
          <div class="-ml-2.75 flex flex-wrap gap-y-1 *:border-l *:border-input/50 *:px-2.5">
            <p>{{ placesLabel(sport, game.tables) }}</p>
            <p class="pr-0!">
              {{ plural(game.sides.flat().length, ['участник', 'участника', 'участников']) }}
            </p>
          </div>
        </div>
      </div>
      <div class="-my-1.5 -mr-2 flex shrink-0 items-center gap-1">
        <slot name="actions" />
      </div>
    </div>

    <div class="mt-3 border-t pt-3 text-[0.9375rem]/snug">
      <h3 class="flex items-center gap-2 text-base font-bold">
        <BookIcon class="size-5 shrink-0" />
        <Skeleton v-if="!rules" class="h-5 w-40" />
        <template v-else>{{ series?.label }}</template>
      </h3>
      <Skeleton v-if="!rules" class="mt-1 h-5" />
      <p v-else class="mt-1 text-muted-foreground">{{ series?.description }}</p>
    </div>

    <div
      v-if="progress.isOver"
      class="-mx-1 mt-3.5 -mb-1 rounded-lg bg-celebration p-3 text-[0.9375rem]"
    >
      <h3 class="flex items-center gap-2 text-base font-bold text-celebration-foreground">
        <TrophyIcon class="size-5 shrink-0" />
        {{ winners.flat().length > 1 ? 'Победители' : 'Победитель' }}
      </h3>
      <ul class="mt-2.5 grid gap-3">
        <li v-for="(side, index) in winners" :key="index" class="grid gap-1.5">
          <ParticipantName
            v-for="participant in side"
            :key="participant.number"
            :participant="participant"
            is-whole
            class="font-bold"
          />
        </li>
      </ul>
      <p class="mt-2.5 text-celebration-foreground">Сыграно матчей: {{ progress.total }}</p>
    </div>
    <div v-else-if="game.isStarted" class="mt-3.5 text-[0.9375rem]">
      <div class="flex flex-wrap justify-between gap-x-2">
        <span class="font-bold">Сыграно {{ progress.played }} из {{ progress.total }}</span>
        <span class="text-muted-foreground">Осталось {{ progress.total - progress.played }}</span>
      </div>
      <div aria-hidden="true" class="mt-2 h-2 overflow-hidden rounded-full bg-muted">
        <div
          class="h-full rounded-full bg-done motion-safe:transition-[width]"
          :style="{ width: `${(progress.played / progress.total) * 100}%` }"
        />
      </div>
    </div>
    <p v-else class="mt-3.5 text-[0.9375rem] text-muted-foreground">
      Игра ещё не началась. Матчей: {{ progress.total }}
    </p>
  </section>
</template>
