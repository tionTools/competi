<script setup lang="ts">
import { renderSVG } from 'uqr'
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'

const props = defineProps<{ link: string; number: string }>()
const open = defineModel<boolean>('open', { required: true })

const { t } = useI18n()

const image = computed(
  () => `data:image/svg+xml,${encodeURIComponent(renderSVG(props.link, { border: 2 }))}`,
)
</script>

<template>
  <Dialog v-model:open="open">
    <DialogContent class="gap-6">
      <DialogHeader>
        <DialogTitle>{{ t('invite.qrTitle', { number }) }}</DialogTitle>
        <DialogDescription>{{ t('invite.qrHint') }}</DialogDescription>
      </DialogHeader>
      <img :src="image" alt="" class="aspect-square w-full" />
    </DialogContent>
  </Dialog>
</template>
