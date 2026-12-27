<script setup lang="ts">
import { useTitle } from '@vueuse/core'
import { computed } from 'vue'
import type { Participation } from '@/types/shared/participation'
import CurrentMatch from './CurrentMatch.vue'
import { currentMatch } from './roadmap'
import { participantStatus } from './status'
import StatusPanel from './StatusPanel.vue'

const SITE = 'competi.tion'

const props = defineProps<{ participation: Participation; gameLabels: Map<string, string> }>()

const match = computed(() => currentMatch(props.participation))
const status = computed(() => participantStatus(props.participation))

useTitle(() => `${status.value.title} – ${SITE}`, { restoreOnUnmount: () => SITE })
</script>

<template>
  <StatusPanel :status="status">
    <CurrentMatch
      v-if="match"
      :key="`${match.game}-${match.match}`"
      :match="match"
      :game-label="gameLabels.get(match.game) ?? ''"
    />
  </StatusPanel>
</template>
