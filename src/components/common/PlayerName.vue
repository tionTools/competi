<script setup lang="ts">
import { Badge } from '@/components/ui/badge'
import type { Participant } from '@/types/shared/competition'
import { participantName } from './labels'
import { participantColor } from './participantColor'
import ParticipantStatus from './ParticipantStatus.vue'

defineProps<{
  player: Participant
  /** Only for the creator: participants never see whether someone is online or was added by hand. */
  hasStatus?: boolean
}>()
</script>

<template>
  <span class="flex min-w-0 items-center gap-2 text-left leading-tight font-bold">
    <ParticipantStatus
      v-if="hasStatus && !player.hasLeft"
      :presence="player.presence"
      class="size-4.5"
    />
    <Badge :color="participantColor(player.number)" class="size-7.75 text-[0.9375rem] font-bold">
      {{ player.number }}
    </Badge>
    <span class="min-w-0 wrap-anywhere">
      <span :class="player.hasLeft && 'text-muted-foreground line-through'">
        {{ participantName(player) }}
      </span>
      <span v-if="player.hasLeft" class="block text-[0.9375rem] text-muted-foreground">Выбыл</span>
    </span>
  </span>
</template>
