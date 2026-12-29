<script setup lang="ts">
import { DoorOpen } from '@lucide/vue'
import { Badge } from '@/components/ui/badge'
import type { Participant } from '@/types/shared/competition'
import { participantName } from './labels'
import { participantColor } from './participantColor'
import ParticipantStatus from './ParticipantStatus.vue'

defineProps<{
  player: Participant
  /** A square number for whoever was added by hand. Only for the creator: participants never see it. */
  marksManual?: boolean
  /** A dot on the number while they are connected. Only for the creator too. */
  hasPresence?: boolean
  /** Whoever left gets a door after the name instead of the word. */
  hasDoor?: boolean
}>()
</script>

<template>
  <span class="flex min-w-0 items-center gap-2 text-left leading-tight font-bold">
    <span class="relative shrink-0">
      <Badge
        :color="participantColor(player.number)"
        :shape="marksManual && player.isManual ? 'square' : 'round'"
        class="size-7.75 text-[0.9375rem] font-bold"
      >
        {{ player.number }}
      </Badge>
      <ParticipantStatus
        v-if="hasPresence && player.presence && !player.hasLeft"
        :presence="player.presence"
      />
    </span>
    <span v-if="marksManual && player.isManual" class="sr-only">Добавлен вручную</span>
    <span class="min-w-0 wrap-anywhere">
      <span :class="player.hasLeft && 'text-muted-foreground line-through'">
        {{ participantName(player) }}
      </span>
      <span v-if="player.hasLeft && !hasDoor" class="block text-[0.9375rem] text-muted-foreground"
        >Выбыл</span
      >
    </span>
    <DoorOpen
      v-if="hasDoor && player.hasLeft"
      role="img"
      aria-label="Выбыл"
      :aria-hidden="false"
      class="size-4.5 shrink-0 text-muted-foreground"
    />
  </span>
</template>
