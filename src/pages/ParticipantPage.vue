<script setup lang="ts">
import { computed, watch } from 'vue'
import { useRouter } from 'vue-router'
import SportRulesProvider from '@/components/common/SportRulesProvider.vue'
import NameForm from '@/components/participant/NameForm.vue'
import ParticipationStatus from '@/components/participant/ParticipationStatus.vue'
import { useParticipantStore } from '@/stores/participant'

const props = defineProps<{ number: string }>()

const participantStore = useParticipantStore()
const router = useRouter()

/** Known before the server answers, so the page is not created anew when it does. */
const joined = computed(
  () => participantStore.participation?.competition ?? participantStore.credentials?.competition,
)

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
  <SportRulesProvider v-if="joined" :key="joined" :sport="participantStore.participation?.sport">
    <ParticipationStatus :participation="participantStore.participation" />
  </SportRulesProvider>
  <NameForm v-else :key="number" :competition="number" />
</template>
