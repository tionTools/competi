<script setup lang="ts">
import { computed } from 'vue'
import court from '@/assets/place-court.svg'
import table from '@/assets/place-table.svg'
import PlayerName from '@/components/common/PlayerName.vue'
import { PLACE_LABELS } from '@/components/common/sports'
import CloseIcon from '@/components/icons/CloseIcon.vue'
import EditIcon from '@/components/icons/EditIcon.vue'
import PlusIcon from '@/components/icons/PlusIcon.vue'
import { Button } from '@/components/ui/button'
import type { Participant, Sport } from '@/types/shared/competition'
import type { TablePick } from './firstRound'

const PICTURES: Record<Sport, string> = { 'table-tennis': table, badminton: court }

const props = defineProps<{
  tables: number[]
  /** Where a match is being played now. */
  busyTables: Set<number>
  sideCount: number
  participants: Map<string, Participant>
  sport: Sport
  disabled?: boolean
}>()
defineEmits<{ edit: [table: number] }>()

const picks = defineModel<TablePick[]>({ required: true })

const isFull = computed(() => picks.value.length >= Math.floor(props.sideCount / 2))

const places = computed(() =>
  props.tables.map((number) => {
    const isBusy = props.busyTables.has(number)
    return {
      number,
      name: `${PLACE_LABELS[props.sport].one} ${number}`,
      sides: picks.value
        .find((pick) => pick.table === number)
        ?.sides.map((side) => side.flatMap((member) => props.participants.get(member) ?? [])),
      isLocked: isBusy || isFull.value,
      note: isBusy ? 'Сейчас идёт матч' : isFull.value ? 'Без матча в этом раунде' : 'По жребию',
    }
  }),
)

function clear(number: number) {
  picks.value = picks.value.filter((pick) => pick.table !== number)
}
</script>

<template>
  <ul class="grid gap-2">
    <li
      v-for="{ number, name, sides, isLocked, note } in places"
      :key="number"
      class="relative overflow-hidden rounded-xl border"
      :class="
        sides ? 'border-success/50 bg-celebration' : isLocked ? 'bg-muted/40' : 'border-input'
      "
    >
      <template v-if="sides">
        <button
          type="button"
          :data-table="number"
          class="block w-full px-3 pb-2.5 text-left -outline-offset-3 focus-visible:outline-3 focus-visible:outline-ring"
          :disabled="disabled"
          @click="$emit('edit', number)"
        >
          <span class="flex min-h-11 items-center gap-2 pr-10 font-bold">
            <img :src="PICTURES[sport]" alt="" class="h-6 w-6.5" />
            {{ name }}
            <EditIcon class="size-4" />
            <span class="sr-only">Изменить</span>
          </span>
          <span class="grid divide-y divide-dashed divide-success/40 border-t border-success/30">
            <span
              v-for="side in sides"
              :key="side.map((member) => member.number).join()"
              class="grid gap-1 py-1.5 last:pb-0"
            >
              <PlayerName
                v-for="member in side"
                :key="member.number"
                :player="member"
                marks-manual
              />
            </span>
          </span>
        </button>
        <Button
          type="button"
          variant="ghost"
          size="icon"
          class="absolute top-0 right-0.5"
          :disabled="disabled"
          :aria-label="`${name}: убрать соперников`"
          @click="clear(number)"
        >
          <CloseIcon class="size-5" />
        </Button>
      </template>
      <button
        v-else
        type="button"
        :data-table="number"
        class="flex min-h-16 w-full items-center gap-3 px-3 py-2 text-left -outline-offset-3 focus-visible:outline-3 focus-visible:outline-ring"
        :disabled="disabled || isLocked"
        @click="$emit('edit', number)"
      >
        <img
          :src="PICTURES[sport]"
          alt=""
          class="h-9 w-8.5"
          :class="isLocked && 'opacity-55 grayscale'"
        />
        <span class="min-w-0 flex-1">
          <span class="block text-[1.0625rem]/tight font-bold">{{ name }}</span>
          <span class="text-[0.9375rem] text-muted-foreground">{{ note }}</span>
        </span>
        <span
          v-if="!isLocked"
          class="grid size-10 place-items-center rounded-md border border-foreground bg-accent"
        >
          <PlusIcon class="size-5.5" />
        </span>
      </button>
    </li>
  </ul>
</template>
