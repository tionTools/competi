<script setup lang="ts">
import { SPORT_EMBLEMS, SPORT_LABELS } from '@/components/common/sports'
import ClockIcon from '@/components/icons/ClockIcon.vue'
import type { Sport } from '@/types/shared/competition'

// Each fact has its divider on the left; the one that starts a line is clipped away.
defineProps<{ name: string; number: string; sport: Sport; startTime: string }>()
</script>

<template>
  <div class="flex items-start gap-3">
    <span
      role="img"
      :aria-label="SPORT_LABELS[sport]"
      class="grid size-11 shrink-0 place-items-center rounded-full bg-accent"
    >
      <component :is="SPORT_EMBLEMS[sport]" class="size-6.5" />
    </span>
    <div class="grid min-w-0 gap-1.5 pt-1.5">
      <h1 class="heading text-[1.5625rem] wrap-anywhere">{{ name || 'Турнир' }}</h1>
      <div class="overflow-x-clip text-muted-foreground">
        <div class="ml-[-11px] flex flex-wrap gap-y-1 *:border-l *:border-input/50 *:px-2.5">
          <p>
            {{ startTime ? 'Код' : 'Код турнира' }}
            <strong class="text-foreground tabular-nums">{{ number }}</strong>
          </p>
          <p v-if="startTime" class="flex items-center gap-1.5 pr-0!">
            <ClockIcon class="size-4.5 shrink-0" />
            <span>
              Начало в <strong class="text-foreground tabular-nums">{{ startTime }}</strong>
            </span>
          </p>
        </div>
      </div>
    </div>
  </div>
</template>
