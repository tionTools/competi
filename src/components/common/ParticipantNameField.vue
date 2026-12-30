<script setup lang="ts">
import { computed } from 'vue'
import GeneratedTextField from '@/components/form/GeneratedTextField.vue'
import type { Sport } from '@/types/shared/competition'
import { MAX_PARTICIPANT_NAME_LENGTH } from '@/types/participant'
import { generateName } from '@/sports/generateName'

const props = defineProps<{
  label: string
  /** Names are made up for it: undefined until known. */
  sport: Sport | undefined
  hint?: string
}>()

const generate = computed(() => {
  const { sport } = props
  return sport && ((current: string) => generateName(sport, 'participant', current))
})
</script>

<template>
  <GeneratedTextField
    name="name"
    :label="label"
    :hint="hint"
    :max-length="MAX_PARTICIPANT_NAME_LENGTH"
    placeholder="Введите имя"
    :generate="generate"
  >
    <slot />
  </GeneratedTextField>
</template>
