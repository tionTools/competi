<script setup lang="ts">
import { Dialog, DialogContent } from '@/components/ui/dialog'
import type { Competition, Game } from '@/types/shared/competition'
import GameAdditionForm from './GameAdditionForm.vue'

defineProps<{ game: Game; competition: Competition }>()
const open = defineModel<boolean>('open', { required: true })
</script>

<template>
  <Dialog v-model:open="open">
    <DialogContent
      class="max-h-[calc(100dvh-1rem)] max-w-[min(calc(100%-1.5rem),var(--container-md))] grid-rows-[auto_minmax(0,1fr)] gap-5 px-4 py-5"
    >
      <GameAdditionForm :game="game" :competition="competition" @added="open = false" />
    </DialogContent>
  </Dialog>
</template>
