<script setup lang="ts">
import { useField, useForm } from 'vee-validate'
import { computed, ref, useId, useTemplateRef } from 'vue'
import { useI18n } from 'vue-i18n'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { focusFirstInvalid } from '@/lib/forms'
import { useCreatorStore } from '@/stores/creator'
import type { Sport } from '@/types/shared/competition'

// The server refuses a higher one: back/src/state/competitions.ts.
const MAX_NUMBER = 99

const props = defineProps<{
  table: number
  tables: number[]
  sport: Sport
}>()
const emit = defineEmits<{ saved: [] }>()

const { t } = useI18n()

const creatorStore = useCreatorStore()
const form = useTemplateRef('form')
const inputId = useId()
const hasFailed = ref(false)

const { handleSubmit, isSubmitting, submitCount } = useForm({
  initialValues: { number: String(props.table) },
})
const { value, errorMessage } = useField<string>('number', (entered) => {
  const number = Number(entered)
  return (
    (Number.isInteger(number) && number >= 1 && number <= MAX_NUMBER) ||
    t('places.numberRange', { max: MAX_NUMBER })
  )
})
const error = computed(() => (submitCount.value > 0 ? errorMessage.value : undefined))
const isSwap = computed(
  () => Number(value.value) !== props.table && props.tables.includes(Number(value.value)),
)

const save = handleSubmit(async ({ number }) => {
  hasFailed.value = false
  if (Number(number) === props.table) return emit('saved')
  try {
    await creatorStore.renumberTable({ table: props.table, number: Number(number) })
    emit('saved')
  } catch {
    hasFailed.value = true
  }
})

async function submit(event: Event) {
  await save(event)
  await focusFirstInvalid(form.value)
}
</script>

<template>
  <form ref="form" class="grid gap-2" novalidate @submit="submit">
    <Label :for="inputId" class="text-base">{{ t('places.number') }}</Label>
    <div class="flex gap-3">
      <Input
        :id="inputId"
        v-model="value"
        inputmode="numeric"
        maxlength="2"
        autocomplete="off"
        class="h-12.5 w-18 text-center tabular-nums"
        :aria-invalid="!!error"
        @focus="($event.target as HTMLInputElement).select()"
      />
      <Button type="submit" class="h-12.5 flex-1 text-[1.0625rem]" :disabled="isSubmitting">{{
        t('common.save')
      }}</Button>
    </div>
    <p class="text-[0.9375rem]">
      <span v-if="error" class="text-destructive">{{ error }}</span>
      <span v-else-if="hasFailed" class="text-destructive">
        Couldn't change the number. Check your connection and try again.
      </span>
      <span v-else-if="isSwap" class="text-muted-foreground">
        {{ t(`places.${sport}.swap`, { first: table, second: Number(value) }) }}
      </span>
    </p>
  </form>
</template>
