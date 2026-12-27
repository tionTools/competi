<script setup lang="ts">
import { Download } from '@lucide/vue'
import { Button } from '@/components/participant/ui/button'
import { usePrint } from '@/composables/usePrint'
import type { Game, Participant, Sport } from '@/types/shared/competition'
import GameInfo from './GameInfo.vue'
import GameSheet from '@/components/common/GameSheet.vue'
import GameTable from './GameTable.vue'

const props = defineProps<{
  competitionName: string
  game: Game
  label: string
  sport: Sport
  participants: Participant[]
}>()

const { printedId, print } = usePrint()

const save = () => print(props.game.id, `${props.competitionName} – ${props.label}`)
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
          <Download />
        </Button>
      </slot>
    </template>
  </GameInfo>

  <GameTable
    :label="`Таблица: ${label}`"
    :side-label="game.format === '2x2' ? 'Пара' : 'Участник'"
    :game="game"
    :participants="participants"
  />

  <GameSheet
    v-if="printedId === game.id"
    :competition-name="competitionName"
    :label="label"
    :game="game"
    :participants="participants"
  />
</template>
