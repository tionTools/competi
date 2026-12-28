<script setup lang="ts">
import { EllipsisVertical, FileDown, Trash2, UserRoundPlus } from '@lucide/vue'
import { computed, ref, useTemplateRef } from 'vue'
import ActionsMenu, { type MenuAction } from '@/components/common/ActionsMenu.vue'
import { gameProgress } from '@/components/common/gameProgress'
import GameSummary from '@/components/common/GameSummary.vue'
import { competitionLabel } from '@/components/common/labels'
import StickyAction from '@/components/common/StickyAction.vue'
import { Button } from '@/components/ui/button'
import { ConfirmDialog } from '@/components/ui/confirm-dialog'
import { useCreatorStore } from '@/stores/creator'
import type { Competition, Game } from '@/types/shared/competition'
import GameAdditionDialog from './GameAdditionDialog.vue'
import GameRounds from './GameRounds.vue'
import GameTablesDialog from './GameTablesDialog.vue'
import { PLACE_ICONS, PLACE_LABELS } from '@/components/common/sports'

const props = defineProps<{ game: Game; label: string; competition: Competition }>()

const creatorStore = useCreatorStore()
const summary = useTemplateRef('summary')
const isOver = computed(() => gameProgress(props.game).isOver)
const isAdding = ref(false)
const isChoosingTables = ref(false)
const isRemoving = ref(false)

const actions = (save: () => void): MenuAction[] => [
  { label: 'Присоединить к игре', icon: UserRoundPlus, run: () => (isAdding.value = true) },
  {
    label: `Изменить ${PLACE_LABELS[props.competition.sport].many.toLowerCase()}`,
    icon: PLACE_ICONS[props.competition.sport],
    run: () => (isChoosingTables.value = true),
  },
  { label: 'Сохранить в PDF', icon: FileDown, run: save },
  {
    label: 'Удалить игру',
    icon: Trash2,
    isDestructive: true,
    run: () => (isRemoving.value = true),
  },
]
</script>

<template>
  <div class="flex min-w-0 flex-1 flex-col gap-5">
    <GameSummary
      ref="summary"
      :competition-name="competitionLabel(competition)"
      :game="game"
      :label="label"
      :sport="competition.sport"
      :participants="competition.participants"
    >
      <template #actions="{ save }">
        <ActionsMenu
          :label="`Действия: ${label}`"
          :icon="EllipsisVertical"
          :actions="actions(save)"
        />
      </template>
    </GameSummary>

    <GameRounds
      :game="game"
      :participants="competition.participants"
      :place-label="PLACE_LABELS[competition.sport].one"
    />

    <StickyAction v-if="!game.isStarted" class="mt-auto">
      <Button type="button" size="lg" @click="creatorStore.startGame(game.id)">Начать игру</Button>
    </StickyAction>
    <StickyAction v-else-if="isOver" class="mt-auto">
      <Button type="button" size="lg" variant="outline" class="px-4" @click="summary?.save()">
        Сохранить в PDF
      </Button>
    </StickyAction>

    <GameAdditionDialog v-model:open="isAdding" :game="game" :competition="competition" />
    <GameTablesDialog v-model:open="isChoosingTables" :game="game" :competition="competition" />
    <ConfirmDialog
      v-model:open="isRemoving"
      title="Удалить игру?"
      :description="`${label} исчезнет из турнира. Участники останутся.`"
      confirm-label="Удалить"
      @confirm="creatorStore.removeGame(game.id)"
    />
  </div>
</template>
