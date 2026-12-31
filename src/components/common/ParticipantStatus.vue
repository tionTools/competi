<script setup lang="ts">
import { useI18n } from 'vue-i18n'
import type { Presence } from '@/types/shared/competition'

/** In a corner of the number: its parent is `relative`. */
defineProps<{ presence: Presence }>()

const { t } = useI18n()
</script>

<template>
  <span
    v-if="presence !== 'offline'"
    :title="t(presence === 'active' ? 'participants.onPage' : 'participants.online')"
    class="absolute -top-0.75 -right-0.75 size-3 rounded-full border-2 border-card"
    :class="
      presence === 'active' ? 'bg-success' : 'bg-[color-mix(in_srgb,var(--input)_60%,var(--card))]'
    "
  />
</template>
