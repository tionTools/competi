<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import GeneratedTextField from '@/components/form/GeneratedTextField.vue'
import { useLanguageStore } from '@/stores/language'
import type { Sport } from '@/types/shared/competition'
import { MAX_PARTICIPANT_NAME_LENGTH } from '@/types/participant'
import { generateName } from '@/sports/generateName'

const props = defineProps<{
  label: string
  /** Names are made up for it: undefined until known. */
  sport: Sport | undefined
  hint?: string
}>()

const { t } = useI18n()
const languageStore = useLanguageStore()

const generate = computed(() => {
  const { sport } = props
  const language = languageStore.current
  return sport && ((current: string) => generateName(sport, language, 'participant', current))
})
</script>

<template>
  <GeneratedTextField
    name="name"
    :label="label"
    :hint="hint"
    :max-length="MAX_PARTICIPANT_NAME_LENGTH"
    :placeholder="t('participantName.placeholder')"
    :generate="generate"
  >
    <slot />
  </GeneratedTextField>
</template>
