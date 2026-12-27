<script setup lang="ts">
import { computed } from 'vue'
import GeneratedTextField from '@/components/form/GeneratedTextField.vue'
import type { Sport } from '@/types/shared/competition'
import { MAX_PARTICIPANT_NAME_LENGTH } from '@/types/participant'
import { generateName } from '@/sports/generateName'

const props = defineProps<{ label: string; sport: Sport; hint?: string; autofill?: boolean }>()

const generate = computed(() => {
  const { sport } = props
  return (current: string) => generateName(sport, 'participant', current)
})
</script>

<template>
  <GeneratedTextField
    name="name"
    :label="label"
    :hint="hint"
    :max-length="MAX_PARTICIPANT_NAME_LENGTH"
    :autofill="autofill"
    :generate="generate"
    generate-label="Придумать имя"
  >
    <slot />
  </GeneratedTextField>
</template>
