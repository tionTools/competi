<script setup lang="ts">
import { usePreferredReducedMotion } from '@vueuse/core'
import { computed, nextTick, ref, useTemplateRef, watch } from 'vue'
import defaultEmblem from '@/assets/icons/game-default.svg'
import { gameLabels } from '@/components/common/gameFormats'
import { competitionLabel, participantLabel } from '@/components/common/labels'
import { participantColor } from '@/components/common/participantColor'
import { Badge } from '@/components/ui/badge'
import { Skeleton } from '@/components/ui/skeleton'
import { Tabs, TabsBar, TabsContent, TabsTrigger } from '@/components/ui/tabs'
import { useParticipantStore } from '@/stores/participant'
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

const props = defineProps<{
  /** Null until the server has sent it. */
  participation: Participation | null
}>()

// The tabs are `manual`: a closing notice returns the focus to the tab tapped last, which must not open it again.
const tab = ref(MAIN_TAB)
const tabs = useTemplateRef('tabs')
const motion = usePreferredReducedMotion()

const participantStore = useParticipantStore()
/** The saved name may be old: the creator can change it too. */
const own = computed(
  () =>
    props.participation ?? {
      number: participantStore.credentials?.number ?? '',
      name: participantStore.savedName,
    },
)
const labels = computed(() => gameLabels(props.participation?.gameFormats ?? []))

watch(
  () => props.participation?.games.map(({ id }) => id) ?? [],
  (ids) => {
    if (!ids.includes(tab.value)) tab.value = MAIN_TAB
  },
)

/** Of the only game. The tabs are below the screen's edge, so changing one alone goes unnoticed. */
async function openTable() {
  tab.value = props.participation?.games[0]?.id ?? MAIN_TAB
  await nextTick()
  // Not `scrollIntoView`: the page's scroll padding leaves room for these very tabs.
  const top = (tabs.value?.$el.getBoundingClientRect().top ?? 0) - TABS_GAP
  window.scrollBy({ top, behavior: motion.value === 'reduce' ? 'instant' : 'smooth' })
}

// Whoever is called to a table must find the match, however far they have scrolled.
watch(
  () => props.participation,
  (current, previous) => {
    const game = previous && current && changedGame(previous, current)
    if (!game) return
    tab.value = game
    window.scrollTo({ top: 0 })
  },
)
</script>

<template>
  <div class="grid grid-cols-[minmax(0,1fr)] gap-5" :aria-busy="!participation">
    <p v-if="!participation" role="status" class="sr-only">Loading the competition…</p>
    <div class="flex items-start justify-between gap-2">
      <CompetitionTitle
        v-if="participation"
        :name="participation.competitionName"
        :number="participation.competition"
        :sport="participation.sport"
        :start-time="participation.startTime"
      />
      <div v-else class="flex flex-1 items-start gap-3">
        <span class="grid size-11 shrink-0 place-items-center rounded-full bg-accent"
          ><img :src="defaultEmblem" alt="" class="size-6.5"
        /></span>
        <div class="grid flex-1 gap-1.5 pt-1.5">
          <Skeleton class="h-7 w-4/5" />
          <Skeleton class="h-6 w-3/5" />
        </div>
      </div>
      <ParticipationMenu :participation="participation" />
    </div>

    <template v-if="participation">
      <NotificationAlert />
      <CurrentStatus :participation="participation" :game-labels="labels" @open-table="openTable" />
    </template>
    <Skeleton v-else class="h-40 rounded-xl" />

    <Tabs ref="tabs" v-model="tab" activation-mode="manual" class="gap-5">
      <TabsBar is-sticky>
        <TabsTrigger :value="MAIN_TAB">Участие</TabsTrigger>
        <TabsTrigger v-for="game in participation?.games" :key="game.id" :value="game.id">
          {{ labels.get(game.id) }}
        </TabsTrigger>
      </TabsBar>

      <TabsContent :value="MAIN_TAB" class="grid gap-5">
        <section
          class="grid justify-items-center gap-4 rounded-xl border bg-card px-4 py-5 text-center"
        >
          <h2 class="text-muted-foreground">Ваш номер и имя</h2>
          <Badge :color="participantColor(own.number)" size="xl">{{ own.number }}</Badge>
          <p class="text-[1.0625rem]/snug font-bold wrap-anywhere">{{ participantLabel(own) }}</p>
        </section>

        <ParticipationRoadmap v-if="participation" :participation="participation" />
        <Skeleton v-else class="h-96 rounded-xl" />
      </TabsContent>

      <template v-if="participation">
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
      </template>
    </Tabs>
  </div>
</template>
