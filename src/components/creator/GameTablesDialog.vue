<script setup lang="ts">
import { useI18n } from 'vue-i18n'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import type { Competition, Game } from '@/types/shared/competition'
import GameTablesForm from './GameTablesForm.vue'

defineProps<{ game: Game; competition: Competition }>()

const { t } = useI18n()
const open = defineModel<boolean>('open', { required: true })
</script>

<template>
  <Dialog v-model:open="open">
    <DialogContent
      class="max-h-[calc(100dvh-1rem)] max-w-[min(calc(100%-1.5rem),var(--container-md))] grid-rows-[auto_minmax(0,1fr)] gap-5 px-4 py-5"
    >
      <DialogHeader>
        <DialogTitle>{{ t(`places.${competition.sport}.forGame`) }}</DialogTitle>
        <DialogDescription>
          {{ t(`places.${competition.sport}.forGameHint`) }}
        </DialogDescription>
      </DialogHeader>
      <GameTablesForm :game="game" :competition="competition" @saved="open = false" />
    </DialogContent>
  </Dialog>
</template>
