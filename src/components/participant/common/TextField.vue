<script setup lang="ts">
import { X } from '@lucide/vue'
import { useField, useIsSubmitting, useSubmitCount } from 'vee-validate'
import { computed, useId, useTemplateRef } from 'vue'
import { Button } from '@/components/participant/ui/button'
import { Input } from '@/components/participant/ui/input'
import { Label } from '@/components/participant/ui/label'

defineOptions({ inheritAttrs: false })

/** Other attributes go to the input. */
const props = defineProps<{
  name: string
  label: string
  maxLength: number
  /** Without it the field may be empty and has a button that clears it. */
  errorMessage?: string
}>()

const id = useId()
const input = useTemplateRef('input')
const errorId = `${id}-error`

const { value, errorMessage: currentError } = useField<string>(
  () => props.name,
  (input) => !props.errorMessage || !!input?.trim() || props.errorMessage,
)
const submitCount = useSubmitCount()
const isSubmitting = useIsSubmitting()
const error = computed(() => (submitCount.value > 0 ? currentError.value : undefined))

function clear() {
  value.value = ''
  input.value?.$el.focus()
}
</script>

<template>
  <div class="grid gap-2">
    <Label :for="id">{{ label }}</Label>
    <div class="flex gap-2">
      <div class="relative min-w-0 flex-1">
        <Input
          ref="input"
          :id="id"
          v-model="value"
          :name="name"
          :maxlength="maxLength"
          :disabled="isSubmitting"
          :aria-invalid="!!error"
          :aria-describedby="error ? errorId : undefined"
          autocomplete="off"
          :required="!!errorMessage"
          :class="!errorMessage && 'pr-11'"
          v-bind="$attrs"
        />
        <Button
          v-if="!errorMessage && value"
          type="button"
          variant="ghost"
          size="icon"
          class="absolute inset-y-0 right-0 text-muted-foreground"
          :aria-label="`Очистить: ${label}`"
          :disabled="isSubmitting"
          @click="clear"
        >
          <X />
        </Button>
      </div>
      <slot />
    </div>
    <p v-if="error" :id="errorId" class="text-sm text-destructive">{{ error }}</p>
  </div>
</template>
