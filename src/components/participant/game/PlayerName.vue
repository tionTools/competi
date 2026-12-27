<script setup lang="ts">
import { participantName } from '@/components/common/labels'
import { participantColor } from '@/components/common/participantColor'
import { Badge } from '@/components/ui/badge'
import type { Participant } from '@/types/shared/competition'

/** For the participant's page: whether someone is online or was added by hand is only the creator's concern. */
defineProps<{ player: Participant }>()
</script>

<template>
  <span class="flex min-w-0 items-center gap-2 text-left leading-tight font-bold">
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
