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
        <DialogTitle>Соревнование № {{ number }}</DialogTitle>
        <DialogDescription
          >Наведите камеру телефона на код, чтобы принять участие.</DialogDescription
        >
      </DialogHeader>
      <img :src="image" alt="QR-код со ссылкой на соревнование" class="aspect-square w-full" />
    </DialogContent>
  </Dialog>
</template>
