<script setup lang="ts">
import { renderSVG } from 'uqr'
import { computed } from 'vue'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'

const props = defineProps<{ link: string; number: string }>()
const open = defineModel<boolean>('open', { required: true })

const image = computed(
  () => `data:image/svg+xml,${encodeURIComponent(renderSVG(props.link, { border: 2 }))}`,
)
</script>

<template>
  <Dialog v-model:open="open">
    <DialogContent class="gap-6">
      <DialogHeader>
        <DialogTitle>Код турнира {{ number }}</DialogTitle>
        <DialogDescription
          >Наведите камеру телефона на QR-код, чтобы войти в турнир.</DialogDescription
        >
      </DialogHeader>
      <img :src="image" alt="QR-код со ссылкой на турнир" class="aspect-square w-full" />
    </DialogContent>
  </Dialog>
</template>
