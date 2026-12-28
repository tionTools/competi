<script setup lang="ts">
import type { Component } from 'vue'
import AwayIcon from '@/components/icons/AwayIcon.vue'
import HereIcon from '@/components/icons/HereIcon.vue'
import ManualIcon from '@/components/icons/ManualIcon.vue'
import OfflineIcon from '@/components/icons/OfflineIcon.vue'
import type { Presence } from '@/types/shared/competition'

/** `presence` is null for a participant added manually. */
const { presence } = defineProps<{ presence: Presence | null }>()

const STATUSES: Record<Presence | 'manual', { label: string; icon: Component }> = {
  offline: { label: 'Нет связи', icon: OfflineIcon },
  online: { label: 'На связи, но страница не открыта', icon: AwayIcon },
  active: { label: 'На странице', icon: HereIcon },
  manual: { label: 'Добавлен вручную', icon: ManualIcon },
}
</script>

<template>
  <span
    role="img"
    :aria-label="STATUSES[presence ?? 'manual'].label"
    :title="STATUSES[presence ?? 'manual'].label"
    class="grid shrink-0 place-items-center"
  >
    <component
      :is="STATUSES[presence ?? 'manual'].icon"
      class="size-full"
      :class="{ 'motion-safe:animate-breath': presence === 'active' }"
    />
  </span>
</template>
