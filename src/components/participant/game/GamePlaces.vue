<script setup lang="ts">
import { useI18n } from 'vue-i18n'
import NextIcon from '@/components/icons/NextIcon.vue'
import type { Participant } from '@/types/shared/competition'
import OwnMark from '@/components/common/OwnMark.vue'
import PlayerName from '@/components/common/PlayerName.vue'
import type { Standing } from './standings'

const { t } = useI18n()

defineProps<{
  standings: Standing[]
  isPair: boolean
  isStarted: boolean
  membersOf: (side: number) => Participant[]
}>()
defineEmits<{ open: [side: number] }>()

const COLUMNS = 'grid w-full grid-cols-[4rem_minmax(0,1fr)_3.25rem_1.75rem] items-center'
</script>

<template>
  <div class="overflow-hidden rounded-xl border bg-card">
    <div
      class="min-h-11 bg-muted/40 text-[0.9375rem] font-bold text-muted-foreground"
      :class="COLUMNS"
    >
      <span class="text-center">{{ t('results.place') }}</span>
      <span>{{ t(isPair ? 'results.pair' : 'named.participant') }}</span>
      <span class="text-center">{{ t('results.points') }}</span>
    </div>
    <ul>
      <li v-for="{ side, isOwn, points, place } in standings" :key="side">
        <button
          type="button"
          class="min-h-16.5 border-t py-2.5 text-left outline-offset-[-3px] focus-visible:outline-3 focus-visible:outline-ring active:bg-accent"
          :class="[COLUMNS, isOwn && 'bg-accent shadow-[inset_4px_0_0_var(--foreground)]']"
          @click="$emit('open', side)"
        >
          <span class="text-center text-xl font-bold tabular-nums">
            {{ place ?? '–' }}
          </span>
          <span class="grid gap-2">
            <OwnMark v-if="isOwn" :is-pair="isPair" class="-mb-0.75" />
            <PlayerName v-for="player in membersOf(side)" :key="player.number" :player="player" />
          </span>
          <span class="text-center text-xl font-bold tabular-nums">
            {{ isStarted ? points : '–' }}
          </span>
          <NextIcon class="size-4.5 text-muted-foreground" />
        </button>
      </li>
    </ul>
  </div>
</template>
