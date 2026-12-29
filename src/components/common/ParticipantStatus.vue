<script setup lang="ts">
import type { Presence } from '@/types/shared/competition'

/** In a corner of the number: its parent is `relative`. */
defineProps<{ presence: Presence }>()

const LABELS: Record<Presence, string> = {
  offline: 'Нет связи',
  online: 'На связи, но страница не открыта',
  active: 'На странице',
}
</script>

<template>
  <span v-if="presence === 'offline'" class="sr-only">{{ LABELS.offline }}</span>
  <span
    v-else
    role="img"
    :aria-label="LABELS[presence]"
    :title="LABELS[presence]"
    class="absolute -top-0.75 -right-0.75 size-3 rounded-full border-2 border-card"
    :class="
      presence === 'active' ? 'bg-success' : 'bg-[color-mix(in_srgb,var(--input)_60%,var(--card))]'
    "
  />
</template>
