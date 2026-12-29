<script setup lang="ts">
import { computed } from 'vue'
import LiveIcon from '@/components/icons/LiveIcon.vue'
import type { Game, Participant, Sport } from '@/types/shared/competition'
import PlayerName from './PlayerName.vue'
import { matchGridOf, outcomeOf, type SideMatch } from './sideMatches'
import { PLACE_LABELS } from './sports'

const props = defineProps<{
  label: string
  game: Game
  sport: Sport
  /** The side of whoever is looking. */
  ownSide?: number
  isPair: boolean
  /** Only for the creator. */
  isForCreator?: boolean
  membersOf: (side: number) => Participant[]
}>()
defineEmits<{ open: [match: SideMatch] }>()

function cellOf(match: SideMatch) {
  const { table, score, isForfeit } = match
  if (table !== null) {
    const label = `${PLACE_LABELS[props.sport].one} ${table}`
    return { match, isPlaying: true, text: label, label }
  }
  if (!score) return { match, isPlaying: false, text: '', label: 'Впереди' }
  const { value, label } = outcomeOf({ score, isForfeit })
  return { match, isPlaying: false, text: value || label, label: value || label }
}

const rows = computed(() =>
  matchGridOf(props.game).map((matches, side) => ({
    side,
    isOwn: side === props.ownSide,
    result: props.game.results[side],
    cells: props.game.sides.map((_, opponent) => {
      const match = matches.get(opponent)
      return match && cellOf(match)
    }),
  })),
)
</script>

<template>
  <div
    role="region"
    :aria-label="label"
    tabindex="0"
    class="isolate max-h-[min(65svh,32rem)] scroll-pt-11 scroll-pl-11 overflow-auto rounded-md border bg-card outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
  >
    <table
      class="w-max min-w-full border-separate border-spacing-0 text-center whitespace-nowrap tabular-nums [&_:is(td,th):not(:last-child)]:border-r [&_tbody_tr:not(:last-child)>*]:border-b"
    >
      <thead
        class="sticky top-0 z-2 text-sm text-muted-foreground [&_th]:h-11 [&_th]:border-b [&_th]:bg-background [&_th]:font-normal"
      >
        <tr>
          <th scope="col" class="sticky left-0 z-1 min-w-11">№</th>
          <th scope="col" class="px-3 text-left">{{ isPair ? 'Пара' : 'Участник' }}</th>
          <th v-for="column in game.sides.length" :key="column" scope="col" class="min-w-12">
            {{ column }}
          </th>
          <th scope="col" class="px-3">Очки</th>
          <th scope="col" class="px-3">Место</th>
        </tr>
      </thead>
      <tbody>
        <tr
          v-for="{ side, isOwn, result, cells } in rows"
          :key="side"
          :class="isOwn && 'bg-accent'"
        >
          <td
            class="sticky left-0 z-1 min-w-11 text-sm"
            :class="
              isOwn
                ? 'bg-accent font-bold shadow-[inset_4px_0_0_var(--foreground)]'
                : 'bg-background text-muted-foreground'
            "
          >
            {{ side + 1 }}
          </td>
          <th scope="row" class="px-3 py-2 text-left">
            <span class="grid gap-1.5">
              <PlayerName
                v-for="player in membersOf(side)"
                :key="player.number"
                :player="player"
                :marks-manual="isForCreator"
                has-door
              />
            </span>
          </th>
          <td
            v-for="(cell, column) in cells"
            :key="column"
            class="h-13 p-0"
            :class="!cell && 'bg-hatched'"
          >
            <button
              v-if="cell"
              type="button"
              class="grid size-full min-w-12 place-content-center justify-items-center px-2 outline-offset-[-3px] focus-visible:outline-3 focus-visible:outline-ring"
              :class="
                cell.isPlaying
                  ? 'bg-foreground text-sm/tight font-bold text-white'
                  : [
                      'active:bg-primary/40',
                      cell.match.isForfeit
                        ? 'w-min text-sm/tight whitespace-normal'
                        : 'font-medium',
                    ]
              "
              :aria-label="`Строка ${side + 1}, столбец ${column + 1}. ${cell.label}`"
              @click="$emit('open', cell.match)"
            >
              <LiveIcon v-if="cell.isPlaying" class="mb-0.5 size-5 text-primary" />
              {{ cell.text }}
            </button>
          </td>
          <td class="font-bold">{{ result?.points }}</td>
          <td class="font-bold">{{ result?.place ?? '–' }}</td>
        </tr>
      </tbody>
    </table>
  </div>
</template>
