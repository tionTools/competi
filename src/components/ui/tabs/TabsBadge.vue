<script setup lang="ts">
defineProps<{ count: number; highlighted?: boolean }>()
</script>

<template>
  <span
    data-slot="tabs-badge"
    class="inline-flex h-5 min-w-5 items-center justify-center rounded-full px-1.5 text-xs tabular-nums"
    :class="
      highlighted ? 'bg-primary text-primary-foreground' : 'bg-foreground/8 text-muted-foreground'
    "
  >
    {{ count }}
  </span>
</template>
