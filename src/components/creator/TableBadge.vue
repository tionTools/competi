<script lang="ts">
export interface TableMatch {
  gameName: string
  /** The participants of both sides. */
  members: Participant[][]
}
</script>

<script setup lang="ts">
import { ref } from 'vue'
import ParticipantName from '@/components/common/ParticipantName.vue'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import type { Participant } from '@/types/shared/competition'
import GameBadges from './GameBadges.vue'
import TableNumberForm from './TableNumberForm.vue'

defineProps<{
  table: number
  /** Every table of the competition. */
  tables: number[]
  /** What a table is called in this sport. */
  label: string
  /** The one being played at the table. */
  match?: TableMatch
}>()

const isOpen = ref(false)

// The keyboard of a phone would cover the page if the field got the focus.
function focusContent(event: Event) {
  event.preventDefault()
  if (!(event.target instanceof HTMLElement)) return
  event.target.querySelector<HTMLElement>('[data-slot="popover-content"]')?.focus()
}
</script>

<template>
  <Popover v-model:open="isOpen">
    <PopoverTrigger
      :aria-label="`${label} ${table}${match ? ', идёт матч' : ''}`"
      class="relative grid h-8 min-w-8 place-items-center rounded-full bg-muted px-2 text-sm font-semibold text-foreground tabular-nums outline-none after:absolute after:-inset-1.5 focus-visible:ring-3 focus-visible:ring-ring/50"
    >
      {{ table }}
      <span
        v-if="match"
        class="absolute -top-0.5 -right-0.5 size-2.5 rounded-full bg-success motion-safe:animate-status-pulse"
      />
    </PopoverTrigger>
    <PopoverContent
      align="start"
      :collision-padding="16"
      :aria-label="`${label} ${table}`"
      class="grid gap-4"
      @open-auto-focus="focusContent"
    >
      <div class="grid gap-2">
        <h2 class="font-semibold">{{ label }} {{ table }}</h2>
        <template v-if="match">
          <p class="flex items-center gap-1 text-sm text-muted-foreground">
            Игра:
            <GameBadges :names="[match.gameName]" />
          </p>
          <ul class="divide-y rounded-md border">
            <li v-for="(side, index) in match.members" :key="index" class="grid gap-1 px-3 py-2">
              <ParticipantName
                v-for="participant in side"
                :key="participant.number"
                :participant="participant"
                size="sm"
              />
            </li>
          </ul>
        </template>
        <p v-else class="text-sm text-muted-foreground">Сейчас никто не играет</p>
      </div>
      <TableNumberForm :table="table" :tables="tables" @saved="isOpen = false" />
    </PopoverContent>
  </Popover>
</template>
