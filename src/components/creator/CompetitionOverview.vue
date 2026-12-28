<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import CompetitionHeader from '@/components/common/CompetitionHeader.vue'
import StickyAction from '@/components/common/StickyAction.vue'
import PlusIcon from '@/components/icons/PlusIcon.vue'
import { Button } from '@/components/ui/button'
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

const props = defineProps<{ competition: Competition }>()

const tab = ref(PARTICIPANTS_TAB)
const isCreatingGame = ref(false)
const labels = computed(() => gameLabels(props.competition.games))
const isFull = computed(
  () => props.competition.participants.length >= props.competition.maxParticipants,
)
const waitingCount = computed(
  () => props.competition.participants.filter(({ isConfirmed }) => !isConfirmed).length,
)
const canCreateGame = computed(
  () => props.competition.participants.filter(canPlay).length >= MIN_PARTICIPANTS,
)

watch(labels, () => {
  if (!labels.value.has(tab.value)) tab.value = PARTICIPANTS_TAB
})
</script>

<template>
  <div class="flex min-w-0 flex-1 flex-col gap-4">
    <div class="grid gap-3">
      <div class="flex items-start justify-between gap-2">
        <CompetitionHeader
          :name="competition.name"
          :number="competition.number"
          :sport="competition.sport"
        />
        <CompetitionMenu :competition="competition" :is-full="isFull" />
      </div>
      <TableBadges :competition="competition" />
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
        <TabsTrigger v-for="game in competition.games" :key="game.id" :value="game.id">
          {{ labels.get(game.id) }}
          <template v-if="tab !== game.id && needsCreator(game)">
            <span class="absolute top-1.5 right-1.5 size-2.5 rounded-full bg-success" />
            <span class="sr-only">Нужно проверить счёт</span>
          </template>
        </TabsTrigger>
      </TabsBar>

      <TabsContent :value="PARTICIPANTS_TAB" class="flex min-w-0 flex-col gap-4">
        <LimitAlert :count="competition.participants.length" :max="competition.maxParticipants" />
        <InviteCard
          :number="competition.number"
          :is-join-closed="competition.isJoinClosed"
          :is-full="isFull"
        />

        <ParticipantList
          :sport="competition.sport"
          :tables="competition.tables"
          :participants="competition.participants"
          :games="competition.games"
          :is-full="isFull"
        />

        <StickyAction class="mt-auto">
          <Button type="button" size="lg" :disabled="!canCreateGame" @click="isCreatingGame = true">
            <PlusIcon />
            Новая игра
          </Button>
          <p v-if="!canCreateGame" class="text-center text-sm text-muted-foreground">
            Нужно не менее двух принятых участников
          </p>
        </StickyAction>
      </TabsContent>

      <TabsContent
        v-for="game in competition.games"
        :key="game.id"
        :value="game.id"
        class="flex min-w-0 flex-col"
      >
        <GameCard :game="game" :label="labels.get(game.id) ?? ''" :competition="competition" />
      </TabsContent>
    </Tabs>

    <GameDialog
      v-model:open="isCreatingGame"
      :competition="competition"
      @created="(id) => (tab = id)"
    />
  </div>
</template>
