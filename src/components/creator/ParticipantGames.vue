<script setup lang="ts">
import { useI18n } from 'vue-i18n'
import GameBadges from './GameBadges.vue'

const { t } = useI18n()

defineProps<{ names: string[] }>()
</script>

<template>
  <span class="flex flex-wrap items-center gap-1 text-sm text-muted-foreground">
    <span>{{ t(names.length === 1 ? 'participants.inGame' : 'participants.inGames') }}</span>
    <GameBadges :names="names" />
  </span>
</template>
