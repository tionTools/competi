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
  <div class="flex flex-wrap items-center gap-1.5">
    <p class="mr-1.5 flex items-center gap-1.5 text-[0.9375rem] font-bold">
      <component :is="PLACE_ICONS[competition.sport]" class="size-5.5 shrink-0" />
      {{ PLACE_LABELS[competition.sport].many }}
    </p>
    <ul role="list" :aria-label="PLACE_LABELS[competition.sport].many" class="contents">
      <li v-for="(table, index) in competition.tables" :key="index">
        <TableBadge
          :table="table"
          :tables="competition.tables"
          :labels="PLACE_LABELS[competition.sport]"
          :match="matches.get(table)"
        />
      </li>
    </ul>
  </div>
</template>
