<script setup lang="ts">
import WarningIcon from '@/components/icons/WarningIcon.vue'

defineProps<{ title: string }>()
</script>

<template>
  <div
    class="flex items-start gap-3 rounded-xl bg-warning p-3.5 text-[0.9375rem]/snug text-warning-foreground"
  >
    <WarningIcon class="size-5.5 shrink-0" />
    <div class="grid gap-1">
      <p class="text-base/snug font-bold">{{ title }}</p>
      <p><slot /></p>
    </div>
  </div>
</template>
