<script setup lang="ts">
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import type { Competition } from '@/types/shared/competition'
import GameForm from './GameForm.vue'

defineProps<{ competition: Competition }>()
const emit = defineEmits<{ created: [id: string] }>()
const open = defineModel<boolean>('open', { required: true })

function finish(id: string) {
  open.value = false
  emit('created', id)
}
</script>

<template>
  <Dialog v-model:open="open">
    <DialogContent class="max-h-[calc(100dvh-2rem)] grid-rows-[auto_minmax(0,1fr)] gap-6">
      <DialogHeader>
        <DialogTitle>Новая игра</DialogTitle>
        <DialogDescription class="sr-only">
          Выберите формат, сколько играть, где играть и кто участвует.
        </DialogDescription>
      </DialogHeader>
      <GameForm :competition="competition" @created="finish" />
    </DialogContent>
  </Dialog>
</template>
