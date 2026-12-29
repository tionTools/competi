<script setup lang="ts">
import { FileDown } from '@lucide/vue'
import { computed, ref } from 'vue'
import { Button } from '@/components/ui/button'
import { usePrint } from '@/composables/usePrint'
import type { Game, Participant, Sport } from '@/types/shared/competition'
import GameInfo from './GameInfo.vue'
import GameSheet from './GameSheet.vue'
import MatchDialog from './MatchDialog.vue'
import ResultsTable from './ResultsTable.vue'
import { matchGridOf, type SideMatch } from './sideMatches'

const props = defineProps<{
  competitionName: string
  game: Game
  label: string
  sport: Sport
  participants: Participant[]
}>()

const { printedId, print } = usePrint()

const isPair = computed(() => props.game.format === '2x2')
const byNumber = computed(() => new Map(props.participants.map((p) => [p.number, p])))
const membersOf = (side: number) =>
  props.game.sides[side]?.flatMap((number) => byNumber.value.get(number) ?? []) ?? []

/** Kept while its dialog closes. */
const openedPair = ref<Pick<SideMatch, 'side' | 'opponent'>>()
const isMatchOpen = ref(false)
const openedMatch = computed(() => {
  const pair = openedPair.value
  return pair && matchGridOf(props.game)[pair.side]?.get(pair.opponent)
})

function openMatch({ side, opponent }: SideMatch) {
  openedPair.value = { side, opponent }
  isMatchOpen.value = true
}

const save = () => print(props.game.id, `${props.competitionName} – ${props.label}`)
defineExpose({ save })
</script>

<template>
  <GameInfo :game="game" :sport="sport" :participants="participants">
    <template #actions>
      <slot name="actions" :save="save">
        <Button
          type="button"
          variant="outline"
          size="icon"
          aria-label="Сохранить результаты в PDF"
          @click="save"
        >
          <FileDown />
        </Button>
      </slot>
    </template>
  </GameInfo>

  <slot />

  <ResultsTable
    :label="`Таблица: ${label}`"
    :game="game"
    :sport="sport"
    :is-pair="isPair"
    is-for-creator
    :members-of="membersOf"
    @open="openMatch"
  />
  <MatchDialog
    v-if="openedMatch"
    v-model:open="isMatchOpen"
    :match="openedMatch"
    :sport="sport"
    :is-pair="isPair"
    is-for-creator
    :members-of="membersOf"
  />

  <GameSheet
    v-if="printedId === game.id"
    :competition-name="competitionName"
    :label="label"
    :game="game"
    :participants="participants"
  />
</template>
