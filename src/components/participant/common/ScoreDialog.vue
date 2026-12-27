<script setup lang="ts">
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/participant/ui/dialog'
import type { Participant, Score, Series } from '@/types/shared/competition'
import ScoreForm from './ScoreForm.vue'

defineProps<{
  description: string
  series: Series
  /** The participants of both sides, in the order of the score. */
  members: Participant[][]
  /** Chosen at first. */
  score: Score | null
  save: (score: Score) => Promise<void>
}>()
const open = defineModel<boolean>('open', { required: true })
</script>

<template>
  <Dialog v-model:open="open">
    <DialogContent class="gap-6">
      <DialogHeader>
        <DialogTitle>Счёт матча</DialogTitle>
        <DialogDescription>{{ description }}</DialogDescription>
      </DialogHeader>
      <ScoreForm
        :series="series"
        :members="members"
        :score="score"
        :save="save"
        @saved="open = false"
      />
    </DialogContent>
  </Dialog>
</template>
