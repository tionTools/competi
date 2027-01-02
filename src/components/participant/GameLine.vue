<script setup lang="ts">
import { useI18n } from 'vue-i18n'
import { Skeleton } from '@/components/ui/skeleton'
import { useSportRules } from '@/sports/rules'
import type { Series } from '@/types/shared/competition'

defineProps<{ label: string; series: Series }>()

const { t } = useI18n()
const rules = useSportRules()
</script>

<template>
  <div class="overflow-x-clip">
    <div class="-ml-2.75 flex flex-wrap gap-y-1 *:border-l *:border-current/40 *:px-2.5">
      <p>{{ label }}</p>
      <p class="pr-0!">
        <Skeleton v-if="!rules" class="inline-block h-4 w-28 align-middle" />
        <template v-else>{{ t(`${rules.series[series]?.texts}.label`) }}</template>
      </p>
    </div>
  </div>
</template>
