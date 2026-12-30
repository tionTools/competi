<script setup lang="ts">
import { useI18n } from 'vue-i18n'
import { useRouter } from 'vue-router'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import QrScanner from './QrScanner.vue'

const emit = defineEmits<{ giveUp: [] }>()
const open = defineModel<boolean>('open', { required: true })

const { t } = useI18n()
const router = useRouter()

async function enter(number: string) {
  await router.push({ name: 'participant', params: { number } })
  open.value = false
}

function giveUp() {
  open.value = false
  emit('giveUp')
}
</script>

<template>
  <Dialog v-model:open="open">
    <DialogContent class="gap-5 pb-4">
      <DialogHeader>
        <DialogTitle>{{ t('scanner.title') }}</DialogTitle>
        <DialogDescription class="whitespace-pre-line">{{ t('scanner.hint') }}</DialogDescription>
      </DialogHeader>
      <QrScanner @found="enter" @give-up="giveUp" />
    </DialogContent>
  </Dialog>
</template>
