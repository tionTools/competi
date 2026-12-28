<script setup lang="ts">
import { Plus } from '@lucide/vue'
import { computed, nextTick, ref, useTemplateRef, watch } from 'vue'
import CompetitionHeader from '@/components/common/CompetitionHeader.vue'
import StickyAction from '@/components/common/StickyAction.vue'
import { Button } from '@/components/ui/button'
import { Tabs, TabsBadge, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import type { Competition } from '@/types/shared/competition'
import CompetitionMenu from './CompetitionMenu.vue'
import GameCard from './GameCard.vue'
import GameDialog from './GameDialog.vue'
import { MIN_PARTICIPANTS, canPlay, gameLabels } from '@/components/common/gameFormats'
import InviteCard from './InviteCard.vue'
import LimitAlert from './LimitAlert.vue'
import ParticipantList from './ParticipantList.vue'
import TableBadges from './TableBadges.vue'

const PARTICIPANTS_TAB = 'participants'

const props = defineProps<{ competition: Competition }>()

const root = useTemplateRef('root')
const tab = ref(PARTICIPANTS_TAB)
const isCreatingGame = ref(false)
const labels = computed(() => gameLabels(props.competition.games))
const canCreateGame = computed(
  () => props.competition.participants.filter(canPlay).length >= MIN_PARTICIPANTS,
)

watch(labels, () => {
  if (!labels.value.has(tab.value)) tab.value = PARTICIPANTS_TAB
})
watch(tab, async () => {
  await nextTick()
  root.value
    ?.querySelector('[role="tab"][data-state="active"]')
    ?.scrollIntoView({ block: 'nearest', inline: 'nearest' })
})
</script>

<template>
  <div ref="root" class="flex min-w-0 flex-1 flex-col gap-6">
    <div class="flex items-start justify-between gap-2">
      <CompetitionHeader
        :name="competition.name"
        :number="competition.number"
        :sport="competition.sport"
        class="pt-1.5"
      >
        <TableBadges :competition="competition" />
      </CompetitionHeader>
      <CompetitionMenu :competition="competition" />
    </div>

    <Tabs v-model="tab" :unmount-on-hide="false" class="flex-1 gap-8">
      <TabsList>
        <TabsTrigger :value="PARTICIPANTS_TAB">
          Участники
          <TabsBadge :count="competition.participants.length" />
        </TabsTrigger>
        <TabsTrigger v-for="game in competition.games" :key="game.id" :value="game.id">
          {{ labels.get(game.id) }}
          <TabsBadge :count="game.sides.flat().length" />
        </TabsTrigger>
      </TabsList>

      <TabsContent :value="PARTICIPANTS_TAB" class="flex min-w-0 flex-col gap-8">
        <LimitAlert :count="competition.participants.length" :max="competition.maxParticipants" />
        <InviteCard :number="competition.number" :is-join-closed="competition.isJoinClosed" />

        <ParticipantList
          :sport="competition.sport"
          :tables="competition.tables"
          :participants="competition.participants"
          :games="competition.games"
        />

        <StickyAction class="mt-auto">
          <Button type="button" size="lg" :disabled="!canCreateGame" @click="isCreatingGame = true">
            <Plus />
            Новая игра
          </Button>
          <p v-if="!canCreateGame" class="text-center text-sm text-muted-foreground">
            Нужны хотя бы два подтверждённых участника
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
