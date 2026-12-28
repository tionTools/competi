<script setup lang="ts">
import CheckIcon from '@/components/icons/CheckIcon.vue'
import { RadioGroupCard } from '@/components/ui/radio-group'

defineProps<{ value: string }>()
</script>

<template>
  <RadioGroupCard
    :value="value"
    class="relative min-w-0 rounded-lg border-[1.5px] border-input bg-card text-[1.0625rem]/tight font-bold active:bg-accent data-[state=checked]:bg-warning"
  >
    <span
      class="absolute top-1.5 right-1.5 hidden size-5.5 place-items-center rounded-full border-[1.5px] border-foreground bg-primary group-data-[state=checked]/card:grid"
    >
      <CheckIcon class="size-3.5" />
    </span>
    <slot />
  </RadioGroupCard>
</template>
