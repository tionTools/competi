<script setup lang="ts">
import { useTitle } from '@vueuse/core'
import { computed, ref, watch } from 'vue'
import defaultEmblem from '@/assets/icons/game-default.svg'
import CompetitionHeader from '@/components/common/CompetitionHeader.vue'
import { SITE, competitionLabel } from '@/components/common/labels'
import StickyAction from '@/components/common/StickyAction.vue'
import PlusIcon from '@/components/icons/PlusIcon.vue'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { Tabs, TabsBadge, TabsBar, TabsContent, TabsTrigger } from '@/components/ui/tabs'
import type { Competition } from '@/types/shared/competition'
import CompetitionMenu from './CompetitionMenu.vue'
import GameCard from './GameCard.vue'
import GameDialog from './GameDialog.vue'
import { MIN_PARTICIPANTS, canPlay, gameLabels } from '@/components/common/gameFormats'
import InviteCard from './InviteCard.vue'
import LimitAlert from './LimitAlert.vue'
import { needsCreator } from './matchState'
import ParticipantList from './ParticipantList.vue'
import TableBadges from './TableBadges.vue'

const PARTICIPANTS_TAB = 'participants'

const props = defineProps<{
  number: string
  /** Null until the server has sent it. */
  competition: Competition | null
}>()

const tab = ref(PARTICIPANTS_TAB)
const isCreatingGame = ref(false)
const labels = computed(() => gameLabels(props.competition?.games ?? []))
const isFull = computed(
  () =>
    !!props.competition &&
    props.competition.participants.length >= props.competition.maxParticipants,
)
const waitingCount = computed(
  () => props.competition?.participants.filter(({ isConfirmed }) => !isConfirmed).length ?? 0,
)
const canCreateGame = computed(
  () => (props.competition?.participants.filter(canPlay).length ?? 0) >= MIN_PARTICIPANTS,
)

useTitle(() => (props.competition ? `${competitionLabel(props.competition)} · ${SITE}` : SITE), {
  restoreOnUnmount: () => SITE,
})

watch(labels, () => {
  if (!labels.value.has(tab.value)) tab.value = PARTICIPANTS_TAB
})
</script>

<template>
  <div class="flex min-w-0 flex-1 flex-col gap-4" :aria-busy="!competition">
    <p v-if="!competition" role="status" class="sr-only">Loading the competition…</p>
    <div class="grid gap-3">
      <div class="flex items-start justify-between gap-2">
        <CompetitionHeader
          v-if="competition"
          :name="competition.name"
          :number="competition.number"
          :sport="competition.sport"
        />
        <div v-else class="flex flex-1 items-center gap-2.5">
          <span class="grid size-10 shrink-0 place-items-center rounded-full bg-accent"
            ><img :src="defaultEmblem" alt="" class="size-6"
          /></span>
          <Skeleton class="h-7 w-3/5" />
        </div>
        <CompetitionMenu :competition="competition" />
      </div>
      <TableBadges v-if="competition" :competition="competition" />
      <Skeleton v-else class="h-8 w-4/5" />
    </div>

    <Tabs v-model="tab" :unmount-on-hide="false" class="flex-1 gap-4">
      <TabsBar is-sticky>
        <TabsTrigger :value="PARTICIPANTS_TAB">
          Участники
          <template v-if="waitingCount > 0">
            <TabsBadge :count="waitingCount" highlighted />
            <span class="sr-only">в ожидании</span>
          </template>
        </TabsTrigger>
        <TabsTrigger v-for="game in competition?.games" :key="game.id" :value="game.id">
          {{ labels.get(game.id) }}
          <template v-if="tab !== game.id && needsCreator(game)">
            <span class="absolute top-1.5 right-1.5 size-2.5 rounded-full bg-success" />
            <span class="sr-only">Нужно проверить счёт</span>
          </template>
        </TabsTrigger>
      </TabsBar>

      <TabsContent :value="PARTICIPANTS_TAB" class="flex min-w-0 flex-col gap-4">
        <LimitAlert
          v-if="competition"
          :count="competition.participants.length"
          :max="competition.maxParticipants"
        />
        <InviteCard :number="number" :competition="competition" :is-full="isFull" />
        <ParticipantList :competition="competition" :is-full="isFull" />

        <StickyAction class="mt-auto">
          <Button type="button" size="lg" :disabled="!canCreateGame" @click="isCreatingGame = true">
            <PlusIcon />
            Новая игра
          </Button>
        </StickyAction>
      </TabsContent>

      <template v-if="competition">
        <TabsContent
          v-for="game in competition.games"
          :key="game.id"
          :value="game.id"
          class="flex min-w-0 flex-col"
        >
          <GameCard :game="game" :label="labels.get(game.id) ?? ''" :competition="competition" />
        </TabsContent>
      </template>
    </Tabs>

    <GameDialog
      v-if="competition"
      v-model:open="isCreatingGame"
      :competition="competition"
      @created="(id) => (tab = id)"
    />
  </div>
</template>
