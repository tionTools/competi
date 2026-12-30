<script setup lang="ts">
import defaultEmblem from '@/assets/icons/game-default.svg'
import { Skeleton } from '@/components/ui/skeleton'
import type { Sport } from '@/types/shared/competition'
import { SPORT_EMBLEMS, SPORT_LABELS } from './sports'

/** The label and the sport are undefined until they are known. */
defineProps<{ label: string | undefined; sport: Sport | undefined }>()
</script>

<template>
  <div class="flex min-w-0 flex-1 items-start gap-2.5">
    <span
      :role="sport && 'img'"
      :aria-label="sport && SPORT_LABELS[sport]"
      class="grid size-10 shrink-0 place-items-center rounded-full bg-accent"
    >
      <component :is="SPORT_EMBLEMS[sport]" v-if="sport" class="size-6" />
      <img v-else :src="defaultEmblem" alt="" class="size-6" />
    </span>
    <Skeleton v-if="label === undefined" class="mt-1.5 h-7 w-3/5" />
    <h1
      v-else
      class="heading min-w-0 pt-1.5 text-[1.5625rem] wrap-anywhere max-[369px]:text-[1.375rem]"
    >
      {{ label }}
    </h1>
  </div>
</template>
