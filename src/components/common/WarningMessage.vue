<script setup lang="ts">
import { TriangleAlert } from '@lucide/vue'

defineProps<{ title: string }>()
</script>

<template>
  <div class="flex items-start gap-3 rounded-md bg-warning p-4 text-sm text-warning-foreground">
    <TriangleAlert class="size-5 shrink-0" />
    <div class="grid gap-1">
      <p class="font-semibold">{{ title }}</p>
      <p><slot /></p>
    </div>
  </div>
</template>
