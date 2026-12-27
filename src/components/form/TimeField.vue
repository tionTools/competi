<script setup lang="ts">
import { useField, useIsSubmitting } from 'vee-validate'
import { ref, useId } from 'vue'
import ClockIcon from '@/components/icons/ClockIcon.vue'
import { Button } from '@/components/ui/button'
import TimeDialog from './TimeDialog.vue'

/** An optional time of day, as "18:30", chosen and erased in a dialog. */
const props = defineProps<{ name: string; label: string; description: string }>()

const id = useId()
const { value } = useField<string>(() => props.name)
const isSubmitting = useIsSubmitting()
const isChoosing = ref(false)
</script>

<template>
  <div class="grid content-start gap-2">
    <span :id="`${id}-label`" class="text-[1.0625rem] leading-none font-bold">{{ label }}</span>
    <Button
      :id="id"
      type="button"
      variant="outline"
      class="h-13 text-[1.0625rem] tabular-nums has-[>svg]:px-2"
      aria-haspopup="dialog"
      :aria-labelledby="`${id}-label ${id}`"
      :disabled="isSubmitting"
      @click="isChoosing = true"
    >
      <ClockIcon class="size-5" />
      {{ value || 'Выбрать' }}
    </Button>
    <TimeDialog
      v-model="value"
      v-model:open="isChoosing"
      :title="label"
      :description="description"
    />
  </div>
</template>
