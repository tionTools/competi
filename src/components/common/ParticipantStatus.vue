<script setup lang="ts">
import { UserPen } from '@lucide/vue'
import type { Presence } from '@/types/shared/competition'

/** `presence` is null for a participant added manually. */
defineProps<{ presence: Presence | null }>()

const PRESENCES: Record<Presence, { label: string; class: string }> = {
  offline: { label: 'Нет связи', class: 'border border-muted-foreground' },
  online: { label: 'На связи, но страница не открыта', class: 'bg-muted-foreground/50' },
  active: { label: 'На странице', class: 'bg-success motion-safe:animate-status-pulse' },
}
</script>

<template>
  <span
    v-if="presence"
    role="img"
    :aria-label="PRESENCES[presence].label"
    :title="PRESENCES[presence].label"
    :class="['inline-block size-[7.5px] shrink-0 rounded-full', PRESENCES[presence].class]"
  />
  <UserPen
    v-else
    role="img"
    aria-label="Добавлен вручную"
    class="inline-block size-3 shrink-0 text-muted-foreground"
  />
</template>
