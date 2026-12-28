<script setup lang="ts">
import { useTemplateRef } from 'vue'
import MinusIcon from '@/components/icons/MinusIcon.vue'
import PlusIcon from '@/components/icons/PlusIcon.vue'
import { Button } from '@/components/ui/button'
import { DAY } from './bill'

const STEP = 15

defineProps<{ isInvalid: boolean; errorId: string }>()
const minutes = defineModel<number>({ required: true })
const input = useTemplateRef('input')

const add = (step: number) => (minutes.value = Math.min(DAY, Math.max(0, minutes.value + step)))

function enter() {
  const field = input.value
  if (!field) return
  minutes.value = Math.min(DAY, Number(field.value.replace(/\D/g, '')))
  // Vue doesn't touch the field when the same number comes out of what was typed.
  field.value = String(minutes.value)
}
</script>

<template>
  <div
    class="flex h-12 w-40 shrink-0 items-center rounded-md border border-input bg-card focus-within:border-ring focus-within:ring-3 focus-within:ring-ring/50"
    :class="isInvalid && 'border-destructive'"
  >
    <Button
      type="button"
      variant="ghost"
      size="icon"
      aria-label="Убавить 15 минут"
      :disabled="minutes === 0"
      @click="add(-STEP)"
    >
      <MinusIcon class="size-4.5" />
    </Button>
    <label class="flex h-full min-w-0 flex-1 items-center justify-center gap-1 font-bold">
      <span class="sr-only">Опоздание в минутах</span>
      <input
        ref="input"
        :value="minutes"
        inputmode="numeric"
        autocomplete="off"
        maxlength="4"
        class="w-[4ch] min-w-0 bg-transparent text-right tabular-nums outline-none"
        :aria-invalid="isInvalid"
        :aria-describedby="isInvalid ? errorId : undefined"
        @focus="input?.select()"
        @change="enter"
        @keydown.enter.prevent="input?.blur()"
      />
      мин
    </label>
    <Button
      type="button"
      variant="ghost"
      size="icon"
      aria-label="Добавить 15 минут"
      :disabled="minutes >= DAY"
      @click="add(STEP)"
    >
      <PlusIcon class="size-4.5" />
    </Button>
  </div>
</template>
