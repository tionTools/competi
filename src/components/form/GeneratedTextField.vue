<script setup lang="ts">
import { useFieldValue, useIsSubmitting, useSetFieldValue } from 'vee-validate'
import { onMounted, ref, watch } from 'vue'
import DiceIcon from '@/components/icons/DiceIcon.vue'
import { Button } from '@/components/ui/button'
import { toast } from '@/lib/toasts'
import TextField from './TextField.vue'

/**
 * An optional text field with a button that makes up a value.
 * A new `generate` replaces the value unless the user typed their own or cleared it. Other attributes go to the
 * input.
 */
const props = defineProps<{
  name: string
  label: string
  maxLength: number
  hint?: string
  generate: (current: string) => Promise<string>
  generateLabel: string
  /** Start with a made-up value. */
  autofill?: boolean
}>()

const value = useFieldValue<string>(() => props.name)
const setValue = useSetFieldValue<string>(() => props.name)
const isSubmitting = useIsSubmitting()
const generated = ref('')

/** False when it could not be made up. */
async function fill() {
  const { generate } = props
  const before = value.value ?? ''
  try {
    const result = await generate(before)
    if (generate !== props.generate || (value.value ?? '') !== before) return true
    generated.value = result
    setValue(result)
    return true
  } catch {
    return false
  }
}

async function regenerate() {
  if (!(await fill())) toast.error("Couldn't load the list. Check your connection.")
}

onMounted(() => {
  if (props.autofill) fill()
})
watch(
  () => props.generate,
  () => {
    if ((value.value ?? '') === generated.value) fill()
  },
)
</script>

<template>
  <TextField :name="name" :label="label" :max-length="maxLength" :hint="hint">
    <Button
      type="button"
      variant="outline"
      size="icon"
      class="size-14 bg-accent"
      :aria-label="generateLabel"
      :disabled="isSubmitting"
      @click="regenerate"
    >
      <DiceIcon class="size-7" />
    </Button>
    <slot />
  </TextField>
</template>
