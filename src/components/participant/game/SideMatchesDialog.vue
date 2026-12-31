<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import type { Participant, Sport } from '@/types/shared/competition'
import MatchList from './MatchList.vue'
import PlayerName from '@/components/common/PlayerName.vue'
import type { SideMatch } from '@/components/common/sideMatches'
import { pointsLabel, type Standing } from './standings'

const { t } = useI18n()

const props = defineProps<{
  standing: Standing
  matches: SideMatch[]
  sport: Sport
  isPair: boolean
  isStarted: boolean
  membersOf: (side: number) => Participant[]
}>()
defineEmits<{ openMatch: [match: SideMatch] }>()
const open = defineModel<boolean>('open', { required: true })

const title = computed(() => {
  if (props.standing.isOwn) return t('gameView.ownMatches')
  return t(props.isPair ? 'gameView.pairMatches' : 'gameView.participantMatches')
})
const summary = computed(() => {
  const { place, points } = props.standing
  if (!props.isStarted) return t('gameView.notStarted')
  return place === null
    ? t('gameView.noResults')
    : `${t('gameView.place', { place })} · ${pointsLabel(points)}`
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
        :sport="sport"
        :is-pair="isPair"
        :members-of="membersOf"
        @open="$emit('openMatch', $event)"
      />
    </DialogContent>
  </Dialog>
</template>
