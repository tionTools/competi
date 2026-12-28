<script setup lang="ts">
import { BellRing, Check, Plus } from '@lucide/vue'
import { computed, ref } from 'vue'
import { participantLabel } from '@/components/common/labels'
import ParticipantName from '@/components/common/ParticipantName.vue'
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
    empty: 'Никто не ждёт подтверждения',
  },
])
</script>

<template>
  <Tabs v-model="tab" class="gap-3">
    <div class="flex flex-wrap items-center justify-end gap-2">
      <TabsList variant="line" class="w-auto max-w-full flex-auto">
        <TabsTrigger v-for="group in groups" :key="group.id" :value="group.id">
          {{ group.title }}
          <TabsBadge
            :count="group.participants.length"
            :highlighted="group.id === 'waiting' && group.participants.length > 0"
          />
        </TabsTrigger>
      </TabsList>
      <WaitingActions v-if="tab === 'waiting'" :participants="waiting" />
      <Button
        v-else
        type="button"
        variant="outline"
        size="icon"
        aria-label="Добавить участника"
        @click="isAdding = true"
      >
        <Plus />
      </Button>
    </div>
    <TabsContent v-for="group in groups" :key="group.id" :value="group.id" aria-live="polite">
      <p v-if="group.participants.length === 0" class="text-muted-foreground">
        {{ group.empty }}
      </p>
      <ul v-else class="divide-y overflow-hidden rounded-md border">
        <li
          v-for="participant in group.participants"
          :key="participant.number"
          class="flex min-h-13 items-center gap-2 py-1 pr-1 pl-3"
          :class="{ 'bg-muted text-muted-foreground': participant.hasLeft }"
        >
          <div class="grid min-w-0 flex-1 gap-1 py-1">
            <ParticipantName :participant="participant" size="sm" class="font-medium" />
            <p v-if="participant.hasLeft" class="pl-4.5 text-xs">Больше не участвует</p>
            <div
              v-else-if="playing.has(participant.number)"
              class="flex flex-wrap items-center gap-1 pl-4.5 text-xs text-muted-foreground"
            >
              <span>{{ playing.get(participant.number)?.length === 1 ? 'Игра:' : 'Игры:' }}</span>
              <GameBadges :names="playing.get(participant.number) ?? []" />
            </div>
          </div>
          <template v-if="!participant.hasLeft">
            <BellRing
              v-if="participant.hasNotifications"
              role="img"
              aria-label="Уведомления включены"
              class="size-4 shrink-0 text-muted-foreground"
            />
            <Button
              v-if="!participant.isConfirmed"
              type="button"
              size="icon"
              :aria-label="`Подтвердить: ${participantLabel(participant)}`"
              @click="creatorStore.confirm(participant.number)"
            >
              <Check />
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
