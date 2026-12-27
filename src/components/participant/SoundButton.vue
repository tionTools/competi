<script setup lang="ts">
import BellIcon from '@/components/icons/BellIcon.vue'
import RingingIcon from '@/components/icons/RingingIcon.vue'

defineProps<{ label: string; isPlaying: boolean }>()
</script>

<template>
  <button
    type="button"
    :aria-label="`Послушать сигнал «${label}»`"
    :aria-pressed="isPlaying"
    class="grid size-11.5 shrink-0 place-items-center rounded-md border-[1.5px] outline-offset-3 focus-visible:outline-3 focus-visible:outline-ring"
    :class="
      isPlaying
        ? 'border-foreground bg-foreground text-primary ring-3 ring-primary'
        : 'border-input/60 bg-card active:bg-accent'
    "
  >
    <RingingIcon v-if="isPlaying" class="size-6.5 origin-[50%_22%] motion-safe:animate-ringing" />
    <BellIcon v-else class="size-6.5" />
  </button>
</template>
