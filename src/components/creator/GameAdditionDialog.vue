<script setup lang="ts">
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import type { Competition, Game } from '@/types/shared/competition'
import GameAdditionForm from './GameAdditionForm.vue'

defineProps<{ game: Game; competition: Competition }>()
const open = defineModel<boolean>('open', { required: true })
</script>

<template>
  <Dialog v-model:open="open">
    <DialogContent class="max-h-[calc(100dvh-2rem)] grid-rows-[auto_minmax(0,1fr)] gap-6">
      <DialogHeader>
        <DialogTitle>Присоединить к игре</DialogTitle>
        <DialogDescription>
          {{
            game.isStarted
              ? 'Новые участники сыграют со всеми. Сыгранные матчи сохранятся.'
              : 'Игра ещё не началась, поэтому жеребьёвка пройдёт заново.'
          }}
        </DialogDescription>
      </DialogHeader>
      <GameAdditionForm :game="game" :competition="competition" @added="open = false" />
    </DialogContent>
  </Dialog>
</template>
