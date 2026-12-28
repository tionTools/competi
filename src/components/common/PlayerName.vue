<script setup lang="ts">
import { DoorOpen } from '@lucide/vue'
import { Badge } from '@/components/ui/badge'
import type { Participant } from '@/types/shared/competition'
import { participantName } from './labels'
import { participantColor } from './participantColor'
import ParticipantStatus from './ParticipantStatus.vue'

defineProps<{
  player: Participant
  /** Only for the creator: participants never see whether someone is online or was added by hand. */
  hasStatus?: boolean
  /** Whoever left gets a door instead of the word. It takes the status's place, or follows the name where there are none. */
  hasDoor?: boolean
}>()
</script>

<template>
  <span class="flex min-w-0 items-center gap-2 text-left leading-tight font-bold">
    <ParticipantStatus
      v-if="hasStatus && !player.hasLeft"
      :presence="player.presence"
      class="size-4.5"
    />
    <DoorOpen
      v-if="hasDoor && player.hasLeft"
      role="img"
      aria-label="Выбыл"
      :aria-hidden="false"
      class="size-4.5 shrink-0 text-muted-foreground"
      :class="!hasStatus && 'order-last'"
    />
    <Badge :color="participantColor(player.number)" class="size-7.75 text-[0.9375rem] font-bold">
      {{ player.number }}
    </Badge>
    <span class="min-w-0 wrap-anywhere">
      <span :class="player.hasLeft && 'text-muted-foreground line-through'">
        {{ participantName(player) }}
      </span>
      <span v-if="player.hasLeft && !hasDoor" class="block text-[0.9375rem] text-muted-foreground"
        >Выбыл</span
      >
    </span>
  </span>
</template>
