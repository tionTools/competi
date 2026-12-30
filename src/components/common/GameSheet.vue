<script setup lang="ts">
import { computed } from 'vue'
import { useSportRules } from '@/sports/rules'
import type { Game, Participant } from '@/types/shared/competition'
import { gameProgress } from './gameProgress'
import { participantLabel, scoreLabel } from './labels'
import { sideScores } from './results'

const props = defineProps<{
  competitionName: string
  label: string
  game: Game
  participants: Participant[]
}>()

const rules = useSportRules()
const scores = computed(() => sideScores(props.game))
const progress = computed(() => gameProgress(props.game))

const sideName = (side: string[]) =>
  side
    .flatMap((number) => props.participants.find((p) => p.number === number) ?? [])
    .map((participant) =>
      participant.name
        ? `${participantLabel(participant)} (${participant.number})`
        : participantLabel(participant),
    )
    .join(' и ')

/** The more columns, the smaller they have to be to fit the page. */
const fontSize = computed(() => {
  const count = props.game.sides.length
  if (count <= 16) return '10pt'
  return count <= 30 ? '7pt' : '4.5pt'
})
</script>

<template>
  <Teleport to="body">
    <article class="print-sheet hidden print:block">
      <h1 class="text-2xl font-semibold">{{ competitionName }}</h1>
      <p class="mt-1">
        {{ label
        }}<template v-if="rules">, {{ rules.series[game.series]?.label.toLowerCase() }}</template>
      </p>
      <p class="mt-3 mb-5">
        <template v-if="progress.isOver">
          {{ progress.winners.flat().length > 1 ? 'Победители' : 'Победитель' }}:
          <strong>{{ progress.winners.map(sideName).join(', ') }}</strong>
        </template>
        <template v-else>
          Игра не закончена. Сыграно матчей: {{ progress.played }} из {{ progress.total }}
        </template>
      </p>
      <table
        class="w-full table-fixed border-collapse text-center tabular-nums [&_:is(td,th)]:border [&_:is(td,th)]:border-foreground/40 [&_:is(td,th)]:px-0.5 [&_:is(td,th)]:py-1.5 [&_tr]:break-inside-avoid"
        :style="{ fontSize }"
      >
        <colgroup>
          <col style="width: 9mm" />
          <col style="width: 55mm" />
          <col v-for="column in game.sides.length" :key="column" />
          <col style="width: 14mm" />
          <col style="width: 14mm" />
        </colgroup>
        <thead>
          <tr>
            <th scope="col">№</th>
            <th scope="col">{{ game.format === '2x2' ? 'Пара' : 'Участник' }}</th>
            <th v-for="column in game.sides.length" :key="column" scope="col">{{ column }}</th>
            <th scope="col">Очки</th>
            <th scope="col">Место</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="(side, index) in game.sides" :key="side.join()">
            <td>{{ index + 1 }}</td>
            <th scope="row" class="text-left font-medium wrap-anywhere">{{ sideName(side) }}</th>
            <td
              v-for="column in game.sides.length"
              :key="column"
              :class="{ 'bg-hatched print-color-exact': column === index + 1 }"
            >
              {{
                scores[index]?.has(column - 1) ? scoreLabel(scores[index]!.get(column - 1)!) : ''
              }}
            </td>
            <td class="font-semibold">{{ game.results[index]?.points }}</td>
            <td>{{ game.results[index]?.place ?? '–' }}</td>
          </tr>
        </tbody>
      </table>
    </article>
  </Teleport>
</template>
