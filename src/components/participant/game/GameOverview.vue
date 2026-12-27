<script setup lang="ts">
import { computed, ref } from 'vue'
import GameSheet from '@/components/common/GameSheet.vue'
import GameTable from '@/components/common/GameTable.vue'
import { gameProgress } from '@/components/common/gameProgress'
import { Tabs, TabsBar, TabsContent, TabsTrigger } from '@/components/ui/tabs'
import { usePrint } from '@/composables/usePrint'
import type { Game, Participant, Sport } from '@/types/shared/competition'
import GameDetails from './GameDetails.vue'
import GamePlaces from './GamePlaces.vue'
import GameWinners from './GameWinners.vue'
import MatchDialog from './MatchDialog.vue'
import MatchList from './MatchList.vue'
import OwnResult from './OwnResult.vue'
import PlayerName from './PlayerName.vue'
import { sideMatchesOf, type SideMatch } from './sideMatches'
import SideMatchesDialog from './SideMatchesDialog.vue'
import { standingsOf } from './standings'

const VIEWS = { places: 'Места', mine: 'Мои матчи', table: 'Таблица' }
type View = keyof typeof VIEWS

const props = defineProps<{
  competitionName: string
  game: Game
  label: string
  sport: Sport
  /** Whoever is looking. */
  ownNumber: string
  participants: Participant[]
}>()

const { printedId, print } = usePrint()

const isPair = computed(() => props.game.format === '2x2')
const byNumber = computed(() => new Map(props.participants.map((p) => [p.number, p])))
const membersOf = (side: number) =>
  props.game.sides[side]?.flatMap((number) => byNumber.value.get(number) ?? []) ?? []

const standings = computed(() => standingsOf(props.game, props.ownNumber))
const isOver = computed(() => gameProgress(props.game).isOver)
const leaders = computed(() => standings.value.filter(({ place }) => place === 1))
const own = computed(() => standings.value.find(({ isOwn }) => isOwn))

const ownMatches = computed(() => (own.value ? sideMatchesOf(props.game, own.value.side) : []))

const isOwnShown = computed(
  () => !!own.value && own.value.place !== null && !(isOver.value && own.value.place === 1),
)
const isOwnShared = computed(
  () => standings.value.filter(({ place }) => place === own.value?.place).length > 1,
)

/** Kept while their dialogs close. */
const openedSide = ref<number>()
const openedPair = ref<Pick<SideMatch, 'side' | 'opponent'>>()
const isSideOpen = ref(false)
const isMatchOpen = ref(false)
/** A fresh dialog each time: one mounted earlier would open under the side's dialog. */
const matchDialogKey = ref(0)

const openedStanding = computed(() => standings.value.find(({ side }) => side === openedSide.value))
const openedMatch = computed(() => {
  const pair = openedPair.value
  return (
    pair && sideMatchesOf(props.game, pair.side).find(({ opponent }) => opponent === pair.opponent)
  )
})

function openSide(side: number) {
  openedSide.value = side
  isSideOpen.value = true
}

function openMatch({ side, opponent }: SideMatch) {
  openedPair.value = { side, opponent }
  matchDialogKey.value++
  isMatchOpen.value = true
}

const chosen = ref<View>()
/** Until the start there is only the draw to look at. */
const view = computed({
  get: () => chosen.value ?? (props.game.isStarted ? 'places' : 'table'),
  set: (value) => (chosen.value = value),
})
</script>

<template>
  <div class="grid grid-cols-[minmax(0,1fr)] gap-4">
    <GameDetails
      :game="game"
      :sport="sport"
      @save="print(game.id, `${competitionName} – ${label}`)"
    />
    <GameWinners v-if="isOver" :winners="leaders" :is-pair="isPair" :members-of="membersOf" />
    <OwnResult
      v-if="own && isOwnShown"
      :own="own"
      :is-shared="isOwnShared"
      :is-pair="isPair"
      :matches-left="ownMatches.filter(({ score }) => !score).length"
      @open="view = 'mine'"
    />

    <Tabs v-model="view" activation-mode="manual" class="gap-3">
      <TabsBar>
        <TabsTrigger
          v-for="(title, value) in VIEWS"
          :key="value"
          :value="value"
          class="flex-1 px-1.5 max-[22.5rem]:text-[0.9375rem]"
        >
          {{ title }}
        </TabsTrigger>
      </TabsBar>
      <TabsContent value="places" class="grid gap-3">
        <GamePlaces
          :standings="standings"
          :is-pair="isPair"
          :is-started="game.isStarted"
          :members-of="membersOf"
          @open="openSide"
        />
        <p v-if="own?.place === null" class="text-muted-foreground">
          Места появятся после первого результата.
        </p>
      </TabsContent>
      <TabsContent value="mine">
        <MatchList
          v-if="own"
          :matches="ownMatches"
          :standing="own"
          :own-side="own.side"
          :sport="sport"
          :is-pair="isPair"
          :members-of="membersOf"
          @open="openMatch"
        />
      </TabsContent>
      <TabsContent value="table" class="grid grid-cols-[minmax(0,1fr)] gap-3">
        <p class="leading-snug text-muted-foreground">
          Первое число — счёт {{ isPair ? 'пары' : 'игрока' }} слева.
        </p>
        <GameTable
          :label="`Таблица: ${label}`"
          :side-label="isPair ? 'Пара' : 'Участник'"
          :game="game"
          :participants="participants"
        >
          <template #member="{ participant }">
            <PlayerName :player="participant" />
          </template>
        </GameTable>
      </TabsContent>
    </Tabs>

    <SideMatchesDialog
      v-if="openedStanding"
      v-model:open="isSideOpen"
      :standing="openedStanding"
      :matches="sideMatchesOf(game, openedStanding.side)"
      :own-side="own?.side"
      :sport="sport"
      :is-pair="isPair"
      :is-started="game.isStarted"
      :members-of="membersOf"
      @open-match="openMatch"
    />
    <MatchDialog
      v-if="openedMatch"
      :key="matchDialogKey"
      v-model:open="isMatchOpen"
      :match="openedMatch"
      :own-side="own?.side"
      :sport="sport"
      :is-pair="isPair"
      :members-of="membersOf"
    />

    <GameSheet
      v-if="printedId === game.id"
      :competition-name="competitionName"
      :label="label"
      :game="game"
      :participants="participants"
    />
  </div>
</template>
