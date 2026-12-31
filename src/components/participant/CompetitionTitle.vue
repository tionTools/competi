<script setup lang="ts">
import { I18nT, useI18n } from 'vue-i18n'
import defaultEmblem from '@/assets/icons/game-default.svg'
import { SPORT_EMBLEMS } from '@/components/common/sports'
import ClockIcon from '@/components/icons/ClockIcon.vue'
import { Skeleton } from '@/components/ui/skeleton'
import type { Sport } from '@/types/shared/competition'

// Each fact has its divider on the left; the one that starts a line is clipped away.
// Everything but the number is undefined until the server has sent it.
defineProps<{
  name: string | undefined
  number: string
  sport: Sport | undefined
  startTime: string | undefined
}>()

const { t } = useI18n()
</script>

<template>
  <div class="flex min-w-0 flex-1 items-start gap-3">
    <span class="grid size-11 shrink-0 place-items-center rounded-full bg-accent">
      <component :is="SPORT_EMBLEMS[sport]" v-if="sport" class="size-6.5" />
      <img v-else :src="defaultEmblem" alt="" class="size-6.5" />
    </span>
    <div class="grid min-w-0 flex-1 gap-1.5 pt-1.5">
      <Skeleton v-if="name === undefined" class="h-7.25 w-4/5" />
      <h1 v-else class="heading text-[1.5625rem] wrap-anywhere">
        {{ name || t('competitionTitle.unnamed') }}
      </h1>
      <div class="overflow-x-clip text-muted-foreground">
        <div class="ml-[-11px] flex flex-wrap gap-y-1 *:border-l *:border-input/50 *:px-2.5">
          <p>
            {{ t(startTime ? 'competitionTitle.code' : 'competitionTitle.fullCode') }}
            <strong class="text-foreground tabular-nums">{{ number }}</strong>
          </p>
          <p v-if="startTime" class="flex items-center gap-1.5 pr-0!">
            <ClockIcon class="size-4.5 shrink-0" />
            <I18nT keypath="competitionTitle.start" tag="span" scope="global">
              <template #time>
                <strong class="text-foreground tabular-nums">{{ startTime }}</strong>
              </template>
            </I18nT>
          </p>
        </div>
      </div>
    </div>
  </div>
</template>
