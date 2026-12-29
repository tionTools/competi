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
import type { Competition, Game, Match } from '@/types/shared/competition'
import CurrentMatches from './CurrentMatches.vue'
import GameAdditionDialog from './GameAdditionDialog.vue'
import GameRounds from './GameRounds.vue'
import GameTablesDialog from './GameTablesDialog.vue'
import MatchScoreDialog from './MatchScoreDialog.vue'
import { PLACE_ICONS, PLACE_LABELS } from '@/components/common/sports'

const props = defineProps<{ game: Game; label: string; competition: Competition }>()

const creatorStore = useCreatorStore()
const summary = useTemplateRef('summary')
const isOver = computed(() => gameProgress(props.game).isOver)
const isAdding = ref(false)
const isChoosingTables = ref(false)
const isRemoving = ref(false)

const placeLabel = computed(() => PLACE_LABELS[props.competition.sport].one)
const byNumber = computed(() => new Map(props.competition.participants.map((p) => [p.number, p])))
const membersOf = (side: number) =>
  props.game.sides[side]?.flatMap((number) => byNumber.value.get(number) ?? []) ?? []

const isScoring = ref(false)
/** Kept while its dialog closes. */
const scoredId = ref<string>()
const scored = computed(() =>
  props.game.rounds.flatMap(({ matches }) => matches).find(({ id }) => id === scoredId.value),
)

function openScore(match: Match) {
  scoredId.value = match.id
  isScoring.value = true
}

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
      <CurrentMatches
        :game="game"
        :members-of="membersOf"
        :place-label="placeLabel"
        @open="openScore"
      />
    </GameSummary>

    <GameRounds :game="game" :members-of="membersOf" :place-label="placeLabel" @open="openScore" />

    <StickyAction v-if="!game.isStarted" class="mt-auto">
      <Button type="button" size="lg" @click="creatorStore.startGame(game.id)">Начать игру</Button>
    </StickyAction>
    <StickyAction v-else-if="isOver" class="mt-auto">
      <Button type="button" size="lg" variant="outline" class="px-4" @click="summary?.save()">
        Сохранить в PDF
      </Button>
    </StickyAction>

    <MatchScoreDialog
      v-if="scored"
      v-model:open="isScoring"
      :game="game"
      :match="scored"
      :members-of="membersOf"
    />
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
