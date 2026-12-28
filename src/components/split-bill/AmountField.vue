<script setup lang="ts">
import { useId } from 'vue'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'

defineProps<{ label: string; isInvalid: boolean; errorId: string }>()
const amount = defineModel<string>({ required: true })
const id = useId()
</script>

<template>
  <div class="grid content-end gap-1.75">
    <Label :for="id" class="text-base/tight font-bold">{{ label }}</Label>
    <Input
      :id="id"
      v-model="amount"
      inputmode="decimal"
      autocomplete="off"
      maxlength="12"
      placeholder="0"
      class="h-13 bg-card text-[1.3125rem] font-bold tabular-nums"
      :aria-invalid="isInvalid"
      :aria-describedby="isInvalid ? errorId : undefined"
    />
  </div>
</template>
