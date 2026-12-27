<script setup lang="ts">
import { onUnmounted } from 'vue'
import { Toaster } from 'vue-sonner'
import 'vue-sonner/style.css'
import { NoticeDialog } from '@/components/participant/ui/notice-dialog'
import { useNotice } from '@/composables/useNotice'
import { useSocketStore } from '@/stores/socket'

const socketStore = useSocketStore()
const { notice, isNoticeOpen } = useNotice()

// On the root, because dialogs, menus and toasts are drawn outside the layout.
const { classList } = document.documentElement
classList.add('public-look')
onUnmounted(() => classList.remove('public-look'))
</script>

<template>
  <main class="relative isolate container min-h-svh py-8">
    <p
      v-if="socketStore.isLost"
      role="status"
      class="sticky top-2 z-10 mb-4 rounded-md bg-destructive px-4 py-2 text-center text-sm text-white"
    >
      Connection lost. Reconnecting…
    </p>
    <RouterView />
  </main>
  <NoticeDialog
    v-model:open="isNoticeOpen"
    :title="notice.title"
    :description="notice.description"
  />
  <Teleport to="body">
    <Toaster position="top-center" />
  </Teleport>
</template>
