<script setup lang="ts">
import { computed, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import PlayerName from '@/components/common/PlayerName.vue'
import CheckIcon from '@/components/icons/CheckIcon.vue'
import PlusIcon from '@/components/icons/PlusIcon.vue'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { Tabs, TabsBadge, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { useCreatorStore } from '@/stores/creator'
import type { Competition } from '@/types/shared/competition'
import AddParticipantDialog from './AddParticipantDialog.vue'
import { gameNamesBy } from '@/components/common/gameFormats'
import ParticipantGames from './ParticipantGames.vue'
import ParticipantMenu from './ParticipantMenu.vue'
import ReachBadge from './ReachBadge.vue'
import WaitingActions from './WaitingActions.vue'

const props = defineProps<{
  /** Null until the server has sent it. */
  competition: Competition | null
  isFull: boolean
}>()

const { t } = useI18n()

const creatorStore = useCreatorStore()
const tab = ref('active')
const isAdding = ref(false)

const playing = computed(() =>
  gameNamesBy(props.competition?.games ?? [], (game) => game.sides.flat()),
)

const participants = computed(() => props.competition?.participants ?? [])
const active = computed(() => participants.value.filter((p) => p.isConfirmed))
const waiting = computed(() => participants.value.filter((p) => !p.isConfirmed))
const groups = computed(() => [
  {
    id: 'active',
    title: t('participants.active'),
    participants: active.value,
    empty: t('participants.noActive'),
  },
  {
    id: 'waiting',
    title: t('participants.waiting'),
    participants: waiting.value,
    empty: t('participants.noWaiting'),
  },
])
</script>

<template>
  <Tabs v-model="tab" class="gap-3">
    <div class="flex min-h-11 items-center justify-between gap-1">
      <TabsList variant="line" class="w-auto">
        <TabsTrigger v-for="group in groups" :key="group.id" :value="group.id">
          {{ group.title }}
          <TabsBadge
            v-if="competition"
            :count="group.participants.length"
            :highlighted="group.id === 'waiting' && group.participants.length > 0"
          />
        </TabsTrigger>
      </TabsList>
      <Button
        v-if="tab === 'active'"
        type="button"
        variant="outline"
        size="icon"
        :disabled="!competition || isFull"
        @click="isAdding = true"
      >
        <PlusIcon class="size-5" />
      </Button>
    </div>
    <WaitingActions v-if="tab === 'waiting'" :participants="waiting" />
    <TabsContent v-for="group in groups" :key="group.id" :value="group.id">
      <div v-if="!competition" class="grid gap-1.5">
        <Skeleton v-for="index in 4" :key="index" class="h-12.5" />
      </div>
      <p v-else-if="group.participants.length === 0" class="py-6 text-center text-muted-foreground">
        {{ group.empty }}
      </p>
      <ul v-else class="divide-y overflow-hidden rounded-xl border bg-card">
        <li
          v-for="participant in group.participants"
          :key="participant.number"
          class="flex min-h-13.5 items-center gap-1 py-1 pr-0.5 pl-2.5 max-[369px]:pl-1.5"
          :class="{ 'bg-muted text-muted-foreground': participant.hasLeft }"
        >
          <div class="grid min-w-0 flex-1 gap-0.5 py-1">
            <PlayerName :player="participant" marks-manual has-presence has-door />
            <p v-if="participant.hasLeft" class="pl-9.75 text-sm">{{ t('participants.left') }}</p>
            <ParticipantGames
              v-else-if="playing.has(participant.number)"
              :names="playing.get(participant.number) ?? []"
              class="pl-9.75"
            />
          </div>
          <template v-if="!participant.hasLeft">
            <ReachBadge :participant="participant" />
            <Button
              v-if="!participant.isConfirmed"
              type="button"
              size="icon"
              class="ml-1"
              @click="creatorStore.confirm(participant.number)"
            >
              <CheckIcon class="size-5" />
            </Button>
            <ParticipantMenu
              :participant="participant"
              :sport="competition.sport"
              :tables="competition.tables"
              :can-remove="!playing.has(participant.number)"
            />
          </template>
        </li>
      </ul>
    </TabsContent>
    <AddParticipantDialog v-if="competition" v-model:open="isAdding" :sport="competition.sport" />
  </Tabs>
</template>
