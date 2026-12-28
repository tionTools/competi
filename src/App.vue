<script setup lang="ts">
import { NoticeDialog } from '@/components/ui/notice-dialog'
import { Toaster } from '@/components/ui/toast'
import { useNotice } from '@/composables/useNotice'

const { notice, isNoticeOpen } = useNotice()
</script>

<template>
  <RouterView />
  <NoticeDialog v-model:open="isNoticeOpen" v-bind="notice" />
  <Teleport to="body">
    <Toaster />
  </Teleport>
</template>
