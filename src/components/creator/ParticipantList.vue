<script setup lang="ts">
import { computed, ref } from 'vue'
import { participantLabel } from '@/components/common/labels'
import ParticipantName from '@/components/common/ParticipantName.vue'
import BellIcon from '@/components/icons/BellIcon.vue'
import CheckIcon from '@/components/icons/CheckIcon.vue'
import PlusIcon from '@/components/icons/PlusIcon.vue'
import { Button } from '@/components/ui/button'
import { Tabs, TabsBadge, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { useCreatorStore } from '@/stores/creator'
import type { Game, Participant, Sport } from '@/types/shared/competition'
import AddParticipantDialog from './AddParticipantDialog.vue'
import GameBadges from './GameBadges.vue'
import { gameNamesBy } from '@/components/common/gameFormats'
import ParticipantMenu from './ParticipantMenu.vue'
import WaitingActions from './WaitingActions.vue'

const props = defineProps<{
  participants: Participant[]
  sport: Sport
  tables: number[]
  games: Game[]
  isFull: boolean
}>()

const creatorStore = useCreatorStore()
const tab = ref('active')
const isAdding = ref(false)

const playing = computed(() => gameNamesBy(props.games, (game) => game.sides.flat()))

const active = computed(() => props.participants.filter((p) => p.isConfirmed))
const waiting = computed(() => props.participants.filter((p) => !p.isConfirmed))
const groups = computed(() => [
  { id: 'active', title: 'Активные', participants: active.value, empty: 'Участников пока нет' },
  {
    id: 'waiting',
    title: 'Ожидающие',
    participants: waiting.value,
    empty: 'Нет заявок на участие',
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
        aria-label="Добавить участника"
        :disabled="isFull"
        @click="isAdding = true"
      >
        <PlusIcon class="size-5" />
      </Button>
    </div>
    <WaitingActions v-if="tab === 'waiting'" :participants="waiting" />
    <TabsContent v-for="group in groups" :key="group.id" :value="group.id" aria-live="polite">
      <p v-if="group.participants.length === 0" class="py-6 text-center text-muted-foreground">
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
            <ParticipantName :participant="participant" class="font-bold" />
            <p v-if="participant.hasLeft" class="pl-6.5 text-sm">Больше не участвует</p>
            <div
              v-else-if="playing.has(participant.number)"
              class="flex flex-wrap items-center gap-1 pl-6.5 text-sm text-muted-foreground"
            >
              <span>{{ playing.get(participant.number)?.length === 1 ? 'Игра' : 'Игры' }}</span>
              <GameBadges :names="playing.get(participant.number) ?? []" />
            </div>
          </div>
          <template v-if="!participant.hasLeft">
            <span
              v-if="participant.hasNotifications"
              role="img"
              aria-label="Уведомления включены"
              class="shrink-0 text-muted-foreground"
            >
              <BellIcon class="size-4.75" />
            </span>
            <Button
              v-if="!participant.isConfirmed"
              type="button"
              size="icon"
              class="ml-1"
              :aria-label="`Подтвердить: ${participantLabel(participant)}`"
              @click="creatorStore.confirm(participant.number)"
            >
              <CheckIcon class="size-5" />
            </Button>
            <ParticipantMenu
              :participant="participant"
              :sport="sport"
              :tables="tables"
              :can-remove="!playing.has(participant.number)"
            />
          </template>
        </li>
      </ul>
    </TabsContent>
    <AddParticipantDialog v-model:open="isAdding" :sport="sport" />
  </Tabs>
</template>
