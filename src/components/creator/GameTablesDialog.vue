<script setup lang="ts">
import { PLACE_LABELS } from '@/components/common/sports'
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
const open = defineModel<boolean>('open', { required: true })
</script>

<template>
  <Dialog v-model:open="open">
    <DialogContent class="max-h-[calc(100dvh-2rem)] grid-rows-[auto_minmax(0,1fr)] gap-6">
      <DialogHeader>
        <DialogTitle>{{ PLACE_LABELS[competition.sport].many }} для игры</DialogTitle>
        <DialogDescription>
          Здесь будут начинаться следующие матчи. Те, что уже идут, доиграют на своих местах.
        </DialogDescription>
      </DialogHeader>
      <GameTablesForm :game="game" :competition="competition" @saved="open = false" />
    </DialogContent>
  </Dialog>
</template>
