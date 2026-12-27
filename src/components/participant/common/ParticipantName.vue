<script setup lang="ts">
import { cva, type VariantProps } from 'class-variance-authority'
import { computed } from 'vue'
import { Badge } from '@/components/participant/ui/badge'
import type { Participant } from '@/types/shared/competition'
import { participantName } from '@/components/common/labels'
import { participantColor } from '@/components/common/participantColor'
import ParticipantStatus from './ParticipantStatus.vue'

const nameVariants = cva('flex min-w-0 items-center', {
  variants: {
    size: {
      sm: 'gap-1.5 text-sm',
      md: 'gap-2 text-base',
      lg: 'gap-3 text-lg',
    },
  },
})

type Size = NonNullable<VariantProps<typeof nameVariants>['size']>

/** It takes the parent's width: a name that doesn't fit is truncated, the number never is. */
const { participant, size = 'md' } = defineProps<{ participant: Participant; size?: Size }>()

const color = computed(() => participantColor(participant.number))
</script>

<template>
  <span :class="nameVariants({ size })">
    <span class="flex w-3 shrink-0 justify-center">
      <ParticipantStatus v-if="!participant.hasLeft" :presence="participant.presence" />
    </span>
    <span
      class="min-w-0 truncate"
      :class="{ 'text-muted-foreground line-through': participant.hasLeft }"
    >
      {{ participantName(participant) }}
    </span>
    <Badge :color="color" :size="size">{{ participant.number }}</Badge>
    <span v-if="participant.hasLeft" class="sr-only">Не участвует</span>
  </span>
</template>
