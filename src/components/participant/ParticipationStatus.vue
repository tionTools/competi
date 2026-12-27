<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import CompetitionHeader from '@/components/common/CompetitionHeader.vue'
import GameSummary from '@/components/common/GameSummary.vue'
import { gameLabels } from '@/components/common/gameFormats'
import { competitionLabel, participantLabel, startLabel } from '@/components/common/labels'
import { participantColor } from '@/components/common/participantColor'
import { Badge } from '@/components/ui/badge'
import { Tabs, TabsBadge, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import type { Participation } from '@/types/shared/participation'
import { changedGame } from './changedGame'
import CurrentStatus from './CurrentStatus.vue'
import NotificationAlert from './NotificationAlert.vue'
import ParticipationMenu from './ParticipationMenu.vue'
import ParticipationRoadmap from './ParticipationRoadmap.vue'

const MAIN_TAB = 'main'

const props = defineProps<{ participation: Participation }>()

// The tabs are `manual`: a closing notice returns the focus to the tab tapped last, which must not open it again.
const tab = ref(MAIN_TAB)
const labels = computed(() => gameLabels(props.participation.gameFormats))

watch(
  () => props.participation.games.map(({ id }) => id),
  (ids) => {
    if (!ids.includes(tab.value)) tab.value = MAIN_TAB
  },
)

/** Of the game played last. */
function openTable() {
  tab.value = props.participation.games.filter(({ isStarted }) => isStarted).at(-1)?.id ?? MAIN_TAB
}

// Whoever is called to a table must find the match, however far they have scrolled.
watch(
  () => props.participation,
  (current, previous) => {
    const game = changedGame(previous, current)
    if (!game) return
    tab.value = game
    window.scrollTo({ top: 0 })
  },
)
</script>

<template>
  <div class="grid grid-cols-[minmax(0,1fr)] gap-5">
    <div class="flex items-start justify-between gap-2">
      <CompetitionHeader
        :name="participation.competitionName"
        :number="participation.competition"
        :sport="participation.sport"
        class="pt-1.5"
      >
        <template v-if="participation.competitionName || participation.startTime" #default>
          <p v-if="participation.competitionName">Соревнование № {{ participation.competition }}</p>
          <p v-if="participation.startTime">{{ startLabel(participation.startTime) }}</p>
        </template>
      </CompetitionHeader>
      <ParticipationMenu :participation="participation" />
    </div>

    <NotificationAlert />

    <CurrentStatus :participation="participation" :game-labels="labels" @open-table="openTable" />

    <Tabs v-model="tab" activation-mode="manual" class="gap-8">
      <TabsList>
        <TabsTrigger :value="MAIN_TAB">Участие</TabsTrigger>
        <TabsTrigger v-for="game in participation.games" :key="game.id" :value="game.id">
          {{ labels.get(game.id) }}
          <TabsBadge :count="game.sides.flat().length" />
        </TabsTrigger>
      </TabsList>

      <TabsContent :value="MAIN_TAB" class="grid gap-8">
        <section class="grid justify-items-center gap-3 rounded-xl border p-6 text-center">
          <h2 class="text-sm text-muted-foreground">Ваш номер</h2>
          <Badge :color="participantColor(participation.number)" size="xl">
            {{ participation.number }}
          </Badge>
          <p class="wrap-anywhere">{{ participantLabel(participation) }}</p>
        </section>

        <ParticipationRoadmap :participation="participation" />
      </TabsContent>

      <TabsContent
        v-for="game in participation.games"
        :key="game.id"
        :value="game.id"
        class="grid grid-cols-[minmax(0,1fr)] gap-8"
      >
        <GameSummary
          :competition-name="
            competitionLabel({
              name: participation.competitionName,
              number: participation.competition,
            })
          "
          :game="game"
          :label="labels.get(game.id) ?? ''"
          :sport="participation.sport"
          :participants="participation.participants"
        />
      </TabsContent>
    </Tabs>
  </div>
</template>
