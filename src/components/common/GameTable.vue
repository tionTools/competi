<script setup lang="ts">
import { computed } from 'vue'
import ParticipantName from '@/components/common/ParticipantName.vue'
import type { Game, Participant } from '@/types/shared/competition'
import { sideScores } from './results'

const props = defineProps<{
  label: string
  /** What a row is called: a participant or a pair. */
  sideLabel: string
  game: Game
  participants: Participant[]
}>()

defineSlots<{
  /** How a participant is shown; the creator's look by default. */
  member?: (props: { participant: Participant }) => unknown
}>()

const scores = computed(() => sideScores(props.game))
const byNumber = computed(() => new Map(props.participants.map((p) => [p.number, p])))
const members = (side: string[] = []) => side.flatMap((number) => byNumber.value.get(number) ?? [])
</script>

<template>
  <div
    role="region"
    :aria-label="label"
    tabindex="0"
    class="overflow-x-auto rounded-md border outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
  >
    <table
      class="w-max min-w-full border-separate border-spacing-0 text-center whitespace-nowrap tabular-nums [&_:is(td,th):not(:last-child)]:border-r [&_tbody_tr:not(:last-child)>*]:border-b [&_thead_th]:border-b"
    >
      <thead class="text-sm text-muted-foreground">
        <tr>
          <th scope="col" class="sticky left-0 z-1 h-11 min-w-11 bg-background font-normal">№</th>
          <th scope="col" class="px-3 text-left font-normal">{{ sideLabel }}</th>
          <th
            v-for="column in game.sides.length"
            :key="column"
            scope="col"
            class="min-w-11 font-normal"
          >
            {{ column }}
          </th>
          <th scope="col" class="px-3 font-normal">Очки</th>
          <th scope="col" class="px-3 font-normal">Место</th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="(side, index) in game.sides" :key="side.join()">
          <td class="sticky left-0 z-1 h-11 min-w-11 bg-background text-sm text-muted-foreground">
            {{ index + 1 }}
          </td>
          <th scope="row" class="px-3 py-2 text-left text-sm font-medium">
            <span class="grid gap-1">
              <template v-for="participant in members(side)" :key="participant.number">
                <slot name="member" :participant="participant">
                  <ParticipantName :participant="participant" size="sm" />
                </slot>
              </template>
            </span>
          </th>
          <td
            v-for="column in game.sides.length"
            :key="column"
            :class="{ 'bg-hatched': column === index + 1 }"
          >
            {{ scores[index]?.get(column - 1)?.join(':') }}
          </td>
          <td class="font-semibold">{{ game.results[index]?.points }}</td>
          <td>{{ game.results[index]?.place ?? '–' }}</td>
        </tr>
      </tbody>
    </table>
  </div>
</template>
