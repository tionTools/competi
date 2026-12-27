<script setup lang="ts">
import { computed } from 'vue'
import { gameNames } from '@/components/common/gameFormats'
import { PLACE_ICONS, PLACE_LABELS } from '@/components/common/sports'
import type { Competition } from '@/types/shared/competition'
import TableBadge, { type TableMatch } from './TableBadge.vue'

const props = defineProps<{ competition: Competition }>()

const matches = computed(() => {
  const { games, participants } = props.competition
  const names = gameNames(games)
  const byNumber = new Map(participants.map((p) => [p.number, p]))
  const byTable = new Map<number, TableMatch>()
  for (const { id, sides, rounds } of games) {
    for (const match of rounds.flatMap((round) => round.matches)) {
      if (match.table === null) continue
      byTable.set(match.table, {
        gameName: names.get(id) ?? '',
        members: match.sides.map((side) =>
          (sides[side] ?? []).flatMap((number) => byNumber.get(number) ?? []),
        ),
      })
    }
  }
  return byTable
})
</script>

<template>
  <div class="flex items-start gap-2 pt-1">
    <component :is="PLACE_ICONS[competition.sport]" class="my-1.5 size-5 shrink-0" />
    <ul :aria-label="PLACE_LABELS[competition.sport].many" class="flex flex-wrap gap-1.5">
      <li v-for="(table, index) in competition.tables" :key="index">
        <TableBadge
          :table="table"
          :tables="competition.tables"
          :label="PLACE_LABELS[competition.sport].one"
          :match="matches.get(table)"
        />
      </li>
    </ul>
  </div>
</template>
