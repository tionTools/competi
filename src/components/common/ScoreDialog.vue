<script setup lang="ts">
import { Dialog, DialogContent } from '@/components/ui/dialog'
import type { Participant, Score, Series } from '@/types/shared/competition'
import ScoreForm from './ScoreForm.vue'

defineProps<{
  description: string
  series: Series
  /** The participants of both sides, in the order of the score. */
  members: Participant[][]
  /** Chosen at first. */
  score: Score | null
  /** The one to correct. */
  saved: Score | null
  /** The first side is whoever enters the score. */
  isOwn?: boolean
  save: (score: Score) => Promise<void>
}>()
const open = defineModel<boolean>('open', { required: true })
</script>

<template>
  <Dialog v-model:open="open">
    <DialogContent class="max-w-[min(calc(100%-1.5rem),var(--container-md))] px-4 pt-5 pb-0">
      <ScoreForm
        :description="description"
        :series="series"
        :members="members"
        :score="score"
        :saved="saved"
        :is-own="isOwn"
        :save="save"
        @saved="open = false"
      />
    </DialogContent>
  </Dialog>
</template>
