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
import OwnResult from './OwnResult.vue'
import PlayerName from './PlayerName.vue'
import { countMatchesLeft, standingsOf } from './standings'

const VIEWS = { places: 'Места', table: 'Таблица' }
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
const membersOf = (numbers: string[]) => numbers.flatMap((n) => byNumber.value.get(n) ?? [])

const standings = computed(() => standingsOf(props.game, props.ownNumber))
const isOver = computed(() => gameProgress(props.game).isOver)
const leaders = computed(() => standings.value.filter(({ place }) => place === 1))
const own = computed(() => standings.value.find(({ isOwn }) => isOwn))

const isOwnShown = computed(
  () => !!own.value && own.value.place !== null && !(isOver.value && own.value.place === 1),
)
const isOwnShared = computed(
  () => standings.value.filter(({ place }) => place === own.value?.place).length > 1,
)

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
      :matches-left="countMatchesLeft(game, own.side)"
    />

    <Tabs v-model="view" activation-mode="manual" class="gap-3">
      <TabsBar>
        <TabsTrigger v-for="(title, value) in VIEWS" :key="value" :value="value" class="flex-1">
          {{ title }}
        </TabsTrigger>
      </TabsBar>
      <TabsContent value="places" class="grid gap-3">
        <GamePlaces
          :standings="standings"
          :is-pair="isPair"
          :is-started="game.isStarted"
          :members-of="membersOf"
        />
        <p v-if="own?.place === null" class="text-muted-foreground">
          Места появятся после первого результата.
        </p>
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

    <GameSheet
      v-if="printedId === game.id"
      :competition-name="competitionName"
      :label="label"
      :game="game"
      :participants="participants"
    />
  </div>
</template>
