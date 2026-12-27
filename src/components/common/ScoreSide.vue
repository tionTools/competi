<script setup lang="ts">
import { Badge } from '@/components/ui/badge'
import type { Participant } from '@/types/shared/competition'
import { participantName } from './labels'
import { participantColor } from './participantColor'

/** Without a label the names are what matters, so they are bold instead. */
defineProps<{ members: Participant[]; label?: string }>()
</script>

<template>
  <div class="grid min-w-0 content-start gap-2 px-2.5">
    <p v-if="label && members.length > 1" class="font-bold @max-2xs:text-center">
      {{ label }}
    </p>
    <div
      v-for="member in members"
      :key="member.number"
      class="flex items-start gap-2 @max-2xs:flex-col @max-2xs:items-center @max-2xs:gap-1 @max-2xs:text-center"
    >
      <Badge :color="participantColor(member.number)" class="size-7.5 text-[0.9375rem] font-bold">
        {{ member.number }}
      </Badge>
      <p
        class="max-w-full min-w-0 pt-0.5 text-[0.9375rem]/tight wrap-anywhere"
        :class="label ? 'text-muted-foreground' : 'font-bold'"
      >
        <span
          v-if="label && members.length === 1"
          class="mb-0.5 block text-base/snug font-bold text-foreground"
        >
          {{ label }}
        </span>
        {{ participantName(member) }}
      </p>
    </div>
  </div>
</template>
