<script setup lang="ts">
import { usePreferredReducedMotion } from '@vueuse/core'
import { computed, nextTick, ref, useTemplateRef, watch } from 'vue'
import { gameLabels } from '@/components/common/gameFormats'
import { competitionLabel, participantLabel } from '@/components/common/labels'
import { participantColor } from '@/components/common/participantColor'
import { Badge } from '@/components/ui/badge'
import { Tabs, TabsBar, TabsContent, TabsTrigger } from '@/components/ui/tabs'
import type { Participation } from '@/types/shared/participation'
import { changedGame } from './changedGame'
import CompetitionTitle from './CompetitionTitle.vue'
import CurrentStatus from './CurrentStatus.vue'
import GameOverview from './game/GameOverview.vue'
import NotificationAlert from './NotificationAlert.vue'
import ParticipationMenu from './ParticipationMenu.vue'
import ParticipationRoadmap from './ParticipationRoadmap.vue'

const MAIN_TAB = 'main'
/** Above the sticky tabs at the top of the screen, in px. */
const TABS_GAP = 8

const props = defineProps<{ participation: Participation }>()

// The tabs are `manual`: a closing notice returns the focus to the tab tapped last, which must not open it again.
const tab = ref(MAIN_TAB)
const tabs = useTemplateRef('tabs')
const motion = usePreferredReducedMotion()
const labels = computed(() => gameLabels(props.participation.gameFormats))

watch(
  () => props.participation.games.map(({ id }) => id),
  (ids) => {
    if (!ids.includes(tab.value)) tab.value = MAIN_TAB
  },
)

/** Of the only game. The tabs are below the screen's edge, so changing one alone goes unnoticed. */
async function openTable() {
  tab.value = props.participation.games[0]?.id ?? MAIN_TAB
  await nextTick()
  // Not `scrollIntoView`: the page's scroll padding leaves room for these very tabs.
  const top = (tabs.value?.$el.getBoundingClientRect().top ?? 0) - TABS_GAP
  window.scrollBy({ top, behavior: motion.value === 'reduce' ? 'instant' : 'smooth' })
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
      <CompetitionTitle
        :name="participation.competitionName"
        :number="participation.competition"
        :sport="participation.sport"
        :start-time="participation.startTime"
      />
      <ParticipationMenu :participation="participation" />
    </div>

    <NotificationAlert />

    <CurrentStatus :participation="participation" :game-labels="labels" @open-table="openTable" />

    <Tabs ref="tabs" v-model="tab" activation-mode="manual" class="gap-5">
      <TabsBar is-sticky>
        <TabsTrigger :value="MAIN_TAB">Участие</TabsTrigger>
        <TabsTrigger v-for="game in participation.games" :key="game.id" :value="game.id">
          {{ labels.get(game.id) }}
        </TabsTrigger>
      </TabsBar>

      <TabsContent :value="MAIN_TAB" class="grid gap-5">
        <section
          class="grid justify-items-center gap-4 rounded-xl border bg-card px-4 py-5 text-center"
        >
          <h2 class="text-muted-foreground">Ваш номер и имя</h2>
          <Badge :color="participantColor(participation.number)" size="xl">
            {{ participation.number }}
          </Badge>
          <p class="text-[1.0625rem]/snug font-bold wrap-anywhere">
            {{ participantLabel(participation) }}
          </p>
        </section>

        <ParticipationRoadmap :participation="participation" />
      </TabsContent>

      <TabsContent v-for="game in participation.games" :key="game.id" :value="game.id">
        <GameOverview
          :competition-name="
            competitionLabel({
              name: participation.competitionName,
              number: participation.competition,
            })
          "
          :game="game"
          :label="labels.get(game.id) ?? ''"
          :sport="participation.sport"
          :own-number="participation.number"
          :participants="participation.participants"
        />
      </TabsContent>
    </Tabs>
  </div>
</template>
