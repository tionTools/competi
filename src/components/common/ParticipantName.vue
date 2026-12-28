<script setup lang="ts">
import { DoorOpen } from '@lucide/vue'
import { cva, type VariantProps } from 'class-variance-authority'
import { computed } from 'vue'
import { Badge } from '@/components/ui/badge'
import type { Participant } from '@/types/shared/competition'
import { participantName } from './labels'
import { participantColor } from './participantColor'
import ParticipantStatus from './ParticipantStatus.vue'

const nameVariants = cva('flex min-w-0 items-center', {
  variants: {
    size: {
      sm: 'gap-1.5 text-sm',
      md: 'gap-1.5 text-base',
      lg: 'gap-3 text-lg',
    },
  },
})

type Size = NonNullable<VariantProps<typeof nameVariants>['size']>

/** It takes the parent's width: a name that doesn't fit is truncated, the number never is. */
const {
  participant,
  size = 'md',
  isWhole,
} = defineProps<{
  participant: Participant
  size?: Size
  /** Wraps a long name instead of truncating it. */
  isWhole?: boolean
}>()

const color = computed(() => participantColor(participant.number))
</script>

<template>
  <span :class="nameVariants({ size })">
    <span class="flex shrink-0 justify-center" :class="size === 'sm' ? 'w-3' : 'w-5'">
      <ParticipantStatus
        v-if="!participant.hasLeft"
        :presence="participant.presence"
        :class="size === 'sm' ? 'size-3' : 'size-4.5'"
      />
      <DoorOpen
        v-else
        class="text-muted-foreground"
        :class="size === 'sm' ? 'size-3' : 'size-4.5'"
      />
    </span>
    <span
      class="min-w-0"
      :class="[
        isWhole ? 'wrap-anywhere' : 'truncate',
        { 'text-muted-foreground line-through': participant.hasLeft },
      ]"
    >
      {{ participantName(participant) }}
    </span>
    <Badge :color="color" :size="size">{{ participant.number }}</Badge>
    <span v-if="participant.hasLeft" class="sr-only">Не участвует</span>
  </span>
</template>
