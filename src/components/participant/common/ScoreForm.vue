<script setup lang="ts">
import { computed, ref } from 'vue'
import ParticipantName from '@/components/participant/common/ParticipantName.vue'
import { Button } from '@/components/participant/ui/button'
import { RadioGroup, RadioGroupCard } from '@/components/participant/ui/radio-group'
import { useSportRules } from '@/sports/rules'
import type { Participant, Score, Series } from '@/types/shared/competition'
import { scoreLabel } from '@/components/common/labels'

const props = defineProps<{
  series: Series
  /** The participants of both sides, in the order of the score. */
  members: Participant[][]
  /** Chosen at first. */
  score: Score | null
  /** Rejects when it fails. */
  save: (score: Score) => Promise<void>
}>()
const emit = defineEmits<{ saved: [] }>()

const rules = useSportRules()
const scores = computed(
  () => new Map(rules.series[props.series]?.scores.map((score) => [scoreLabel(score), score])),
)
const chosen = ref(props.score ? scoreLabel(props.score) : undefined)
const isSaving = ref(false)
const hasFailed = ref(false)

async function submit() {
  const score = scores.value.get(chosen.value ?? '')
  if (!score) return
  isSaving.value = true
  hasFailed.value = false
  try {
    await props.save(score)
    emit('saved')
  } catch {
    hasFailed.value = true
  } finally {
    isSaving.value = false
  }
}
</script>

<template>
  <form class="grid min-w-0 grid-cols-1 gap-6" novalidate @submit.prevent="submit">
    <div class="grid gap-3">
      <div class="grid grid-cols-2 gap-3">
        <div
          v-for="(side, index) in members"
          :key="index"
          class="grid min-w-0 content-start justify-items-center gap-1 font-medium"
        >
          <ParticipantName
            v-for="participant in side"
            :key="participant.number"
            :participant="participant"
            size="sm"
            class="max-w-full"
          />
        </div>
      </div>
      <RadioGroup v-model="chosen" aria-label="Счёт" class="grid-cols-2" :disabled="isSaving">
        <RadioGroupCard
          v-for="[key, [first, second]] in scores"
          :key="key"
          :value="key"
          class="text-xl font-semibold tabular-nums"
          :class="{ 'col-span-2': first === second }"
        >
          {{ key }}
        </RadioGroupCard>
      </RadioGroup>
    </div>
    <div class="grid gap-2">
      <p v-if="hasFailed" role="alert" class="text-sm text-destructive">
        Couldn't save the score. Check your connection and try again.
      </p>
      <Button type="submit" size="lg" :disabled="isSaving || !chosen">Сохранить</Button>
    </div>
  </form>
</template>
