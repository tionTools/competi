<script setup lang="ts">
import type { HTMLAttributes } from 'vue'
import { cn } from '@/lib/utils'

/** A one-line value that wraps instead of being cut off: Enter submits the form, as in an input. */
const props = defineProps<{ class?: HTMLAttributes['class'] }>()

const model = defineModel<string>()

function update(event: Event) {
  const field = event.target as HTMLTextAreaElement
  if (/[\r\n]/.test(field.value)) field.value = field.value.replace(/\s*[\r\n]+\s*/g, ' ')
  model.value = field.value
}

function submit(event: KeyboardEvent) {
  if (event.isComposing) return
  event.preventDefault()
  ;(event.target as HTMLTextAreaElement).form?.requestSubmit()
}
</script>

<template>
  <textarea
    :value="model"
    rows="1"
    enterkeyhint="done"
    data-slot="input"
    :class="
      cn(
        'block min-h-14 w-full min-w-0 resize-none rounded-md border-[1.5px] border-input bg-card px-4 py-3.5 text-[1.0625rem]/6 wrap-anywhere outline-none field-sizing-content selection:bg-primary selection:text-primary-foreground placeholder:text-muted-foreground disabled:opacity-50',
        'not-supports-[field-sizing:content]:h-20',
        'focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50',
        'aria-invalid:border-destructive aria-invalid:ring-destructive/20',
        props.class,
      )
    "
    @input="update"
    @keydown.enter="submit"
  />
</template>
