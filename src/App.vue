<script setup lang="ts">
import { Toaster } from 'vue-sonner'
import 'vue-sonner/style.css'
import { NoticeDialog } from '@/components/ui/notice-dialog'
import { useNotice } from '@/composables/useNotice'

const { notice, isNoticeOpen } = useNotice()
</script>

<template>
  <RouterView />
  <NoticeDialog
    v-model:open="isNoticeOpen"
    :title="notice.title"
    :description="notice.description"
  />
  <Teleport to="body">
    <Toaster position="top-center" />
  </Teleport>
</template>
