<script setup lang="ts">
import GameBadges from './GameBadges.vue'

defineProps<{ names: string[] }>()
</script>

<template>
  <span class="flex flex-wrap items-center gap-1 pl-6.5 text-sm text-muted-foreground">
    <span>{{ names.length === 1 ? 'Игра' : 'Игры' }}</span>
    <GameBadges :names="names" />
  </span>
</template>
