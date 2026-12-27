<script setup lang="ts">
import { useSocketStore } from '@/stores/socket'

const socketStore = useSocketStore()
</script>

<template>
  <main class="relative isolate container min-h-svh py-6">
    <p
      v-if="socketStore.isLost"
      role="status"
      class="sticky top-2 z-10 mb-4 rounded-md bg-destructive px-4 py-2 text-center text-sm text-white"
    >
      Connection lost. Reconnecting…
    </p>
    <RouterView />
  </main>
</template>
