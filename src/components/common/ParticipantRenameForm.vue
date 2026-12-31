<script setup lang="ts">
import { useForm } from 'vee-validate'
import { ref, useTemplateRef } from 'vue'
import { useI18n } from 'vue-i18n'
import { Button } from '@/components/ui/button'
import { focusFirstInvalid } from '@/lib/forms'
import type { Sport } from '@/types/shared/competition'
import ParticipantNameField from './ParticipantNameField.vue'

const props = defineProps<{ name: string; sport: Sport; save: (name: string) => Promise<void> }>()

const { t } = useI18n()

const form = useTemplateRef('form')
const hasFailed = ref(false)

const { handleSubmit, isSubmitting } = useForm({ initialValues: { name: props.name } })

const rename = handleSubmit(async ({ name }) => {
  hasFailed.value = false
  try {
    await props.save(name)
  } catch {
    hasFailed.value = true
  }
})

async function submit(event: Event) {
  await rename(event)
  await focusFirstInvalid(form.value)
}
</script>

<template>
  <form ref="form" class="grid gap-6" novalidate @submit="submit">
    <ParticipantNameField :label="t('participants.name')" :sport="sport" />
    <div class="grid gap-2">
      <p v-if="hasFailed" class="text-sm text-destructive">
        Couldn't save the name. Check your connection and try again.
      </p>
      <Button type="submit" size="lg" :disabled="isSubmitting">{{ t('common.save') }}</Button>
    </div>
  </form>
</template>
