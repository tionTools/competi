<script setup lang="ts">
import type { Participant } from '@/types/shared/competition'
import OwnMark from './OwnMark.vue'
import PlayerName from './PlayerName.vue'
import type { Standing } from './standings'

defineProps<{
  standings: Standing[]
  isPair: boolean
  isStarted: boolean
  membersOf: (numbers: string[]) => Participant[]
}>()
</script>

<template>
  <div class="overflow-hidden rounded-xl border bg-card">
    <table class="w-full table-fixed">
      <thead class="bg-muted/40 text-[0.9375rem] text-muted-foreground">
        <tr class="h-11 *:font-bold">
          <th scope="col" class="w-16">Место</th>
          <th scope="col" class="text-left">{{ isPair ? 'Пара' : 'Участник' }}</th>
          <th scope="col" class="w-16">Очки</th>
        </tr>
      </thead>
      <tbody class="text-center text-xl font-bold tabular-nums">
        <tr
          v-for="{ side, numbers, isOwn, points, place } in standings"
          :key="side"
          class="h-16.5 border-t"
          :class="isOwn && 'bg-accent shadow-[inset_4px_0_0_var(--foreground)]'"
        >
          <td>{{ place ?? '–' }}</td>
          <th scope="row" class="py-2.5 text-base">
            <OwnMark v-if="isOwn" :is-pair="isPair" class="mb-1.25" />
            <span class="grid gap-2">
              <PlayerName
                v-for="player in membersOf(numbers)"
                :key="player.number"
                :player="player"
              />
            </span>
          </th>
          <td>{{ isStarted ? points : '–' }}</td>
        </tr>
      </tbody>
    </table>
  </div>
</template>
