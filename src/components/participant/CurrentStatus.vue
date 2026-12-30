<script setup lang="ts">
import { Table2 } from '@lucide/vue'
import { useTitle } from '@vueuse/core'
import { computed } from 'vue'
import { SITE } from '@/components/common/labels'
import { Button } from '@/components/ui/button'
import { useParticipantStore } from '@/stores/participant'
import type { Participation } from '@/types/shared/participation'
import CurrentMatch from './CurrentMatch.vue'
import { currentMatch, currentStep } from './roadmap'
import { participantStatus, summonsTitle } from './status'
import StatusCard from './StatusCard.vue'
import SummonsDialog from './SummonsDialog.vue'

const props = defineProps<{ participation: Participation; gameLabels: Map<string, string> }>()
const emit = defineEmits<{ openTable: [] }>()

const participantStore = useParticipantStore()

const match = computed(() => currentMatch(props.participation))
/** With several games there is no telling which table is meant: the text sends to the tabs instead. */
const hasTableButton = computed(
  () => currentStep(props.participation) === 'played' && props.participation.games.length === 1,
)
const status = computed(() => participantStatus(props.participation))
const pageTitle = computed(() =>
  participantStore.summons
    ? summonsTitle(participantStore.summons.summons, props.participation.sport)
    : status.value.title,
)

useTitle(() => `${pageTitle.value} · ${SITE}`, { restoreOnUnmount: () => SITE })
</script>

<template>
  <div>
    <p role="status" class="sr-only">{{ status.title }}. {{ status.text }}</p>
    <StatusCard :status="status">
      <CurrentMatch
        v-if="match"
        :key="`${match.game}-${match.match}`"
        :match="match"
        :game-label="gameLabels.get(match.game) ?? ''"
      />
      <div v-if="hasTableButton" class="px-4 pb-4.5">
        <Button type="button" size="lg" variant="outline" class="w-full" @click="emit('openTable')">
          <Table2 class="size-5" />
          Смотреть таблицу
        </Button>
      </div>
    </StatusCard>
    <SummonsDialog :sport="participation.sport" />
  </div>
</template>
