<script setup lang="ts">
import { Table2 } from '@lucide/vue'
import { useTitle } from '@vueuse/core'
import { computed } from 'vue'
import CheckIcon from '@/components/icons/CheckIcon.vue'
import { Button } from '@/components/ui/button'
import { useParticipantStore } from '@/stores/participant'
import type { Participation } from '@/types/shared/participation'
import CurrentMatch from './CurrentMatch.vue'
import { currentMatch, currentStep } from './roadmap'
import { participantStatus, summonsStatus } from './status'
import StatusCard from './StatusCard.vue'

const SITE = 'competi.tion'

const props = defineProps<{ participation: Participation; gameLabels: Map<string, string> }>()
const emit = defineEmits<{ openTable: [] }>()

const participantStore = useParticipantStore()

const match = computed(() => currentMatch(props.participation))
const isPlayed = computed(() => currentStep(props.participation) === 'played')
const status = computed(() =>
  participantStore.summons
    ? summonsStatus(participantStore.summons.summons, props.participation.sport)
    : participantStatus(props.participation),
)

useTitle(() => `${status.value.title} · ${SITE}`, { restoreOnUnmount: () => SITE })
</script>

<template>
  <div>
    <p role="status" class="sr-only">{{ status.title }}. {{ status.text }}</p>
    <StatusCard :status="status">
      <CurrentMatch
        v-if="match"
        v-show="!participantStore.summons"
        :key="`${match.game}-${match.match}`"
        :match="match"
        :game-label="gameLabels.get(match.game) ?? ''"
      />
      <div v-if="participantStore.summons" class="px-4 pb-4.5">
        <Button
          type="button"
          size="lg"
          class="w-full bg-foreground text-white shadow-none"
          @click="participantStore.dismissSummons"
        >
          <CheckIcon class="size-5" />
          Понятно
        </Button>
      </div>
      <div v-else-if="isPlayed" class="px-4 pb-4.5">
        <Button type="button" size="lg" variant="outline" class="w-full" @click="emit('openTable')">
          <Table2 class="size-5" />
          Смотреть таблицу
        </Button>
      </div>
    </StatusCard>
  </div>
</template>
