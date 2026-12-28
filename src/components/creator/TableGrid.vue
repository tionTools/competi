<script setup lang="ts">
import { computed } from 'vue'
import { CheckboxCard } from '@/components/ui/checkbox'
import type { Game } from '@/types/shared/competition'
import GameBadges from './GameBadges.vue'
import { gameNamesBy } from '@/components/common/gameFormats'

const props = defineProps<{
  tables: number[]
  /** What a table is called in this sport. */
  label: string
  games: Game[]
  /** The id of the error's element while there is an error. */
  errorId?: string
}>()

const selected = defineModel<number[]>({ required: true })

const names = computed(() => gameNamesBy(props.games, (game) => game.tables))

function toggle(table: number) {
  selected.value = selected.value.includes(table)
    ? selected.value.filter((other) => other !== table)
    : [...selected.value, table].sort((a, b) => a - b)
}
</script>

<template>
  <div role="group" :aria-label="label" class="grid grid-cols-2 gap-2.5">
    <CheckboxCard
      v-for="table in tables"
      :key="table"
      :model-value="selected.includes(table)"
      :aria-invalid="!!errorId"
      :aria-describedby="errorId"
      class="min-h-22 aria-invalid:border-input"
      @update:model-value="toggle(table)"
    >
      <span class="text-[1.75rem]/tight font-bold tabular-nums">
        <span class="sr-only">{{ label }}</span>
        {{ table }}
      </span>
      <span v-if="names.has(table)" class="flex flex-wrap justify-center gap-1">
        <GameBadges :names="names.get(table) ?? []" />
      </span>
    </CheckboxCard>
  </div>
</template>
