<script setup lang="ts">
import { computed } from 'vue'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import type { Participant, Sport } from '@/types/shared/competition'
import MatchList from './MatchList.vue'
import PlayerName from './PlayerName.vue'
import type { SideMatch } from './sideMatches'
import { pointsLabel, type Standing } from './standings'

const props = defineProps<{
  standing: Standing
  matches: SideMatch[]
  ownSide?: number
  sport: Sport
  isPair: boolean
  isStarted: boolean
  membersOf: (side: number) => Participant[]
}>()
defineEmits<{ openMatch: [match: SideMatch] }>()
const open = defineModel<boolean>('open', { required: true })

const title = computed(() => {
  if (props.standing.isOwn) return 'Мои матчи'
  return props.isPair ? 'Матчи пары' : 'Матчи участника'
})
const summary = computed(() => {
  const { place, points } = props.standing
  if (!props.isStarted) return 'Игра ещё не началась'
  return place === null ? 'Пока без результатов' : `${place}-е место · ${pointsLabel(points)}`
})
</script>

<template>
  <Dialog v-model:open="open">
    <DialogContent
      class="max-w-[min(calc(100%-1.5rem),var(--container-md))] grid-cols-[minmax(0,1fr)] px-4 pt-5 pb-4 max-[22.5rem]:px-2.5"
    >
      <DialogHeader>
        <DialogTitle>{{ title }}</DialogTitle>
        <DialogDescription>{{ summary }}</DialogDescription>
      </DialogHeader>
      <div class="grid gap-2 px-1">
        <PlayerName
          v-for="player in membersOf(standing.side)"
          :key="player.number"
          :player="player"
        />
      </div>
      <MatchList
        :matches="matches"
        :standing="standing"
        :own-side="ownSide"
        :sport="sport"
        :is-pair="isPair"
        :members-of="membersOf"
        @open="$emit('openMatch', $event)"
      />
    </DialogContent>
  </Dialog>
</template>
