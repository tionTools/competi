<script setup lang="ts">
import { useTemplateRef } from 'vue'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Skeleton } from '@/components/ui/skeleton'
import { useSportRules } from '@/sports/rules'
import type { Competition } from '@/types/shared/competition'
import GameForm from './GameForm.vue'

defineProps<{ competition: Competition }>()
const emit = defineEmits<{ created: [id: string] }>()
const open = defineModel<boolean>('open', { required: true })
const form = useTemplateRef('form')
const rules = useSportRules()

// Closed while the game is being created, it would not open the game's tab.
function setOpen(value: boolean) {
  if (!form.value?.isSubmitting) open.value = value
}

function finish(id: string) {
  open.value = false
  emit('created', id)
}
</script>

<template>
  <Dialog :open="open" @update:open="setOpen">
    <DialogContent
      class="h-[min(39rem,calc(100dvh-1rem))] max-w-[min(calc(100%-1.5rem),var(--container-md))] grid-rows-[auto_minmax(0,1fr)] gap-3 p-4 max-[23rem]:px-3"
    >
      <DialogHeader>
        <DialogTitle>Новая игра</DialogTitle>
        <DialogDescription class="sr-only">
          Выберите формат, сколько играть, где играть и кто участвует.
        </DialogDescription>
      </DialogHeader>
      <GameForm
        v-if="rules"
        ref="form"
        :competition="competition"
        :rules="rules"
        @created="finish"
      />
      <div v-else class="grid content-start gap-3">
        <Skeleton v-for="index in 2" :key="index" class="h-32 rounded-xl" />
      </div>
    </DialogContent>
  </Dialog>
</template>
