<script setup lang="ts">
import { useForm } from 'vee-validate'
import { ref, useTemplateRef } from 'vue'
import ParticipantNameField from '@/components/common/ParticipantNameField.vue'
import { Button } from '@/components/ui/button'
import { focusFirstInvalid } from '@/lib/forms'
import { useCreatorStore } from '@/stores/creator'
import type { Sport } from '@/types/shared/competition'

defineProps<{ sport: Sport }>()
const emit = defineEmits<{ added: [] }>()

const creatorStore = useCreatorStore()
const form = useTemplateRef('form')
const failure = ref('')

const { handleSubmit, isSubmitting } = useForm({
  initialValues: { name: '' },
})

const add = handleSubmit(async ({ name }) => {
  failure.value = ''
  try {
    if (await creatorStore.addParticipant(name)) emit('added')
    else failure.value = 'В соревновании больше нет мест.'
  } catch {
    failure.value = "Couldn't add the participant. Check your connection and try again."
  }
})

async function submit(event: Event) {
  await add(event)
  await focusFirstInvalid(form.value)
}
</script>

<template>
  <form ref="form" class="grid gap-6" novalidate @submit="submit">
    <ParticipantNameField label="Имя" :sport="sport" autofill />
    <div class="grid gap-2">
      <p v-if="failure" role="alert" class="text-sm text-destructive">{{ failure }}</p>
      <Button type="submit" size="lg" :disabled="isSubmitting">Добавить</Button>
    </div>
  </form>
</template>
