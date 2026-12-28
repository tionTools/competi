<script setup lang="ts">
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
        <DialogTitle>Сканировать QR-код</DialogTitle>
        <DialogDescription
          >Наведите камеру на QR-код турнира.<br />Его покажет организатор.</DialogDescription
        >
      </DialogHeader>
      <QrScanner @found="enter" @give-up="giveUp" />
    </DialogContent>
  </Dialog>
</template>
