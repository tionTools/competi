<script setup lang="ts">
import { useSocketStore } from '@/stores/socket'

const socketStore = useSocketStore()
</script>

<template>
  <main class="relative isolate container flex min-h-svh flex-col py-6">
    <RouterView />
  </main>
  <Teleport to="body">
    <p
      v-if="socketStore.isLost"
      class="pointer-events-none fixed inset-x-4 top-[max(0.5rem,env(safe-area-inset-top))] z-55 mx-auto max-w-md rounded-md bg-destructive px-4 py-2 text-center text-sm text-white"
    >
      Connection lost. Reconnecting…
    </p>
  </Teleport>
</template>
