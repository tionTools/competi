<script setup lang="ts">
import type { Sport } from '@/types/shared/competition'
import { competitionLabel } from './labels'
import { SPORT_EMBLEMS, SPORT_LABELS } from './sports'

defineProps<{ name: string; number: string; sport: Sport }>()
</script>

<template>
  <div class="flex min-w-0 items-start gap-2.5">
    <span
      role="img"
      :aria-label="SPORT_LABELS[sport]"
      class="grid size-10 shrink-0 place-items-center rounded-full bg-accent"
    >
      <component :is="SPORT_EMBLEMS[sport]" class="size-6" />
    </span>
    <h1 class="heading min-w-0 pt-1.5 text-[1.5625rem] wrap-anywhere max-[369px]:text-[1.375rem]">
      {{ competitionLabel({ name, number }) }}
    </h1>
  </div>
</template>
