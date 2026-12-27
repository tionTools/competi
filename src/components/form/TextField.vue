<script setup lang="ts">
import { useField, useIsSubmitting, useSubmitCount } from 'vee-validate'
import { computed, useId, useTemplateRef } from 'vue'
import CloseIcon from '@/components/icons/CloseIcon.vue'
import { Button } from '@/components/ui/button'
import { GrowingInput } from '@/components/ui/input'
import { Label } from '@/components/ui/label'

defineOptions({ inheritAttrs: false })

/** Other attributes go to the input. */
const props = defineProps<{
  name: string
  label: string
  maxLength: number
  hint?: string
  /** Without it the field may be empty and has a button that clears it. */
  errorMessage?: string
}>()

const id = useId()
const input = useTemplateRef('input')
const errorId = `${id}-error`
const hintId = `${id}-hint`

const { value, errorMessage: currentError } = useField<string>(
  () => props.name,
  (input) => !props.errorMessage || !!input?.trim() || props.errorMessage,
)
const submitCount = useSubmitCount()
const isSubmitting = useIsSubmitting()
const error = computed(() => (submitCount.value > 0 ? currentError.value : undefined))
const description = computed(() => {
  if (error.value) return errorId
  return props.hint ? hintId : undefined
})

function clear() {
  value.value = ''
  input.value?.$el.focus()
}
</script>

<template>
  <div class="grid gap-2">
    <Label :for="id" class="text-[1.0625rem]">{{ label }}</Label>
    <div class="flex gap-2">
      <div class="relative min-w-0 flex-1">
        <GrowingInput
          ref="input"
          :id="id"
          v-model="value"
          :name="name"
          :maxlength="maxLength"
          :disabled="isSubmitting"
          :aria-invalid="!!error"
          :aria-describedby="description"
          autocomplete="off"
          :required="!!errorMessage"
          :class="!errorMessage && 'pr-12'"
          v-bind="$attrs"
        />
        <Button
          v-if="!errorMessage && value"
          type="button"
          variant="ghost"
          size="icon"
          class="absolute inset-y-0 right-0.5 my-auto text-muted-foreground"
          :aria-label="`Очистить: ${label}`"
          :disabled="isSubmitting"
          @click="clear"
        >
          <CloseIcon class="size-5" />
        </Button>
      </div>
      <slot />
    </div>
    <p v-if="error" :id="errorId" class="text-sm text-destructive">{{ error }}</p>
    <p v-else-if="hint" :id="hintId" class="text-[0.9375rem]/snug text-muted-foreground">
      {{ hint }}
    </p>
  </div>
</template>
