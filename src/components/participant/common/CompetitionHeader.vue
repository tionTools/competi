<script setup lang="ts">
import type { Sport } from '@/types/shared/competition'
import { competitionLabel } from '@/components/common/labels'
import { SPORT_ICONS, SPORT_LABELS } from '@/components/common/sports'

defineProps<{ name: string; number: string; sport: Sport }>()
</script>

<template>
  <div class="flex min-w-0 items-start gap-3">
    <span
      role="img"
      :aria-label="SPORT_LABELS[sport]"
      class="-mt-1 grid size-10 shrink-0 place-items-center rounded-full bg-muted text-muted-foreground"
    >
      <component :is="SPORT_ICONS[sport]" class="size-5" />
    </span>
    <div class="grid min-w-0 gap-1">
      <h1 class="text-2xl font-semibold wrap-anywhere">{{ competitionLabel({ name, number }) }}</h1>
      <div v-if="$slots.default" class="text-muted-foreground">
        <slot />
      </div>
    </div>
  </div>
</template>
