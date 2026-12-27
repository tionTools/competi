<script setup lang="ts">
import { watch } from 'vue'
import { useRouter } from 'vue-router'
import SportRulesProvider from '@/components/participant/common/SportRulesProvider.vue'
import NameForm from '@/components/participant/NameForm.vue'
import ParticipationStatus from '@/components/participant/ParticipationStatus.vue'
import { useParticipantStore } from '@/stores/participant'

const props = defineProps<{ number: string }>()

const participantStore = useParticipantStore()
const router = useRouter()

// Not before the server confirms it: the saved competition may be over.
watch(
  () => participantStore.participation?.competition,
  (current) => {
    if (current && current !== props.number) {
      router.replace({ name: 'participant', params: { number: current } })
    }
  },
  { immediate: true },
)
</script>

<template>
  <SportRulesProvider
    v-if="participantStore.participation"
    :key="participantStore.participation.competition"
    :sport="participantStore.participation.sport"
  >
    <ParticipationStatus :participation="participantStore.participation" />
  </SportRulesProvider>
  <p v-else-if="participantStore.isRestoring" role="status" class="text-muted-foreground">
    Connecting to the competition…
  </p>
  <NameForm v-else :key="number" :competition="number" />
</template>
