<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import CompetitionHeader from '@/components/common/CompetitionHeader.vue'
import GameSummary from '@/components/common/GameSummary.vue'
import { gameLabels } from '@/components/common/gameFormats'
import { competitionLabel, participantLabel } from '@/components/common/labels'
import { participantColor } from '@/components/common/participantColor'
import { Badge } from '@/components/ui/badge'
import { Tabs, TabsBadge, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import type { Participation, Progress } from '@/types/shared/participation'
import CurrentMatch from './CurrentMatch.vue'
import NotificationSettings from './NotificationSettings.vue'
import ParticipationMenu from './ParticipationMenu.vue'

const MAIN_TAB = 'main'

const props = defineProps<{ participation: Participation }>()

const tab = ref(MAIN_TAB)
const labels = computed(() => gameLabels(props.participation.gameFormats))

watch(
  () => props.participation.games.map(({ id }) => id),
  (ids) => {
    if (!ids.includes(tab.value)) tab.value = MAIN_TAB
  },
)

// Whoever is called to a table must find the match, however far they have scrolled.
watch(
  () =>
    props.participation.matches.map(({ game, match, table }) =>
      [game, match, table !== null].join(),
    ),
  (keys, previous) => {
    if (keys.some((key) => !previous.includes(key))) window.scrollTo({ top: 0 })
  },
)

const PROGRESS_LABELS: Record<Progress, { title: string; description: string }> = {
  'not-started': { title: 'Вы участвуете', description: 'Соревнование скоро начнётся' },
  playing: {
    title: 'Сейчас вы не играете',
    description: 'Когда подойдёт ваш матч, появится сообщение',
  },
  over: { title: 'Все ваши матчи сыграны', description: 'Спасибо за игру!' },
}
</script>

<template>
  <div class="grid grid-cols-[minmax(0,1fr)] gap-8">
    <div class="flex items-start justify-between gap-2">
      <CompetitionHeader
        :name="participation.competitionName"
        :number="participation.competition"
        :sport="participation.sport"
        class="pt-1.5"
      >
        <template v-if="participation.competitionName" #default
          >Соревнование № {{ participation.competition }}</template
        >
      </CompetitionHeader>
      <ParticipationMenu :participation="participation" />
    </div>

    <CurrentMatch
      v-for="match in participation.matches"
      :key="`${match.game}-${match.match}`"
      :match="match"
      :game-label="labels.get(match.game) ?? ''"
      :sport="participation.sport"
    />

    <Tabs v-model="tab" class="gap-8">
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

        <div v-if="participation.matches.length === 0" role="status" class="grid gap-1 text-center">
          <template v-if="participation.isConfirmed">
            <p class="text-lg font-semibold">{{ PROGRESS_LABELS[participation.progress].title }}</p>
            <p class="text-muted-foreground">
              {{ PROGRESS_LABELS[participation.progress].description }}
            </p>
          </template>
          <template v-else>
            <p class="text-lg font-semibold">Ожидайте</p>
            <p class="text-muted-foreground">Скоро вас примут в соревнование</p>
          </template>
        </div>

        <NotificationSettings :is-enabled="participation.hasNotifications" />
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
