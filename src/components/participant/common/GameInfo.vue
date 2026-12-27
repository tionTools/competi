<script setup lang="ts">
import { Trophy } from '@lucide/vue'
import { computed } from 'vue'
import { useSportRules } from '@/sports/rules'
import type { Game, Participant, Sport } from '@/types/shared/competition'
import { GAME_FORMATS } from '@/components/common/gameFormats'
import { gameProgress } from '@/components/common/gameProgress'
import ParticipantName from './ParticipantName.vue'
import { PLACE_LABELS } from '@/components/common/sports'

const props = defineProps<{ game: Game; sport: Sport; participants: Participant[] }>()

const rules = useSportRules()
const series = computed(() => rules.series[props.game.series])
const progress = computed(() => gameProgress(props.game))
const winners = computed(() =>
  progress.value.winners.map((side) =>
    side.flatMap((number) => props.participants.find((p) => p.number === number) ?? []),
  ),
)
</script>

<template>
  <section class="grid gap-4 rounded-xl border p-4">
    <div class="flex items-start justify-between gap-2">
      <div class="grid gap-1 pt-1">
        <h2 class="text-lg font-semibold">{{ GAME_FORMATS[game.format].description }} игра</h2>
        <p class="text-sm text-muted-foreground">
          {{ PLACE_LABELS[sport].many }}: {{ game.tables.join(', ') }}
        </p>
      </div>
      <div class="flex shrink-0 items-center gap-1">
        <slot name="actions" />
      </div>
    </div>

    <div class="grid gap-1 text-sm">
      <h3 class="font-medium">{{ series?.label }}</h3>
      <p class="text-muted-foreground">{{ series?.description }}</p>
    </div>

    <div v-if="progress.isOver" class="grid gap-2 rounded-lg bg-success/10 p-3">
      <h3 class="flex items-center gap-2 text-sm font-medium">
        <Trophy class="size-4 shrink-0 text-success" />
        {{ winners.flat().length > 1 ? 'Победители' : 'Победитель' }}
      </h3>
      <ul class="grid gap-3">
        <li v-for="(side, index) in winners" :key="index" class="grid gap-1">
          <ParticipantName
            v-for="participant in side"
            :key="participant.number"
            :participant="participant"
            class="font-semibold"
          />
        </li>
      </ul>
      <p class="text-sm text-muted-foreground">Сыграно матчей: {{ progress.total }}</p>
    </div>
    <div v-else-if="game.isStarted" class="grid gap-2 text-sm">
      <div class="flex justify-between gap-2">
        <span>Сыграно {{ progress.played }} из {{ progress.total }}</span>
        <span class="text-muted-foreground"> Осталось {{ progress.total - progress.played }} </span>
      </div>
      <div aria-hidden="true" class="h-2 overflow-hidden rounded-full bg-muted">
        <div
          class="h-full rounded-full bg-success transition-[width]"
          :style="{ width: `${(progress.played / progress.total) * 100}%` }"
        />
      </div>
    </div>
    <p v-else class="text-sm text-muted-foreground">
      Игра ещё не началась. Матчей: {{ progress.total }}
    </p>
  </section>
</template>
