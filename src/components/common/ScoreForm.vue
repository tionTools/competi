<script setup lang="ts">
import { computed, ref, shallowRef } from 'vue'
import CheckIcon from '@/components/icons/CheckIcon.vue'
import { Button } from '@/components/ui/button'
import { DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { RadioGroup, RadioGroupCard } from '@/components/ui/radio-group'
import { Skeleton } from '@/components/ui/skeleton'
import { useSportRules } from '@/sports/rules'
import type { Participant, Score, Series } from '@/types/shared/competition'
import { scoreLabel } from './labels'
import ScoreSide from './ScoreSide.vue'

const props = defineProps<{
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
  /** Rejects when it fails. */
  save: (score: Score) => Promise<void>
}>()
const emit = defineEmits<{ saved: [] }>()

const rules = useSportRules()
const scores = computed(
  () =>
    new Map(rules.value?.series[props.series]?.scores.map((score) => [scoreLabel(score), score])),
)
const chosen = ref(props.score ? scoreLabel(props.score) : undefined)
const savedKey = computed(() => props.saved && scoreLabel(props.saved))

const liveHeader = computed(() => ({
  title: props.saved ? 'Изменить счёт' : 'Счёт матча',
  description: props.description,
}))
/** The new score arrives before the dialog has closed: its header must not change on the way out. */
const keptHeader = shallowRef<{ title: string; description: string }>()
const header = computed(() => keptHeader.value ?? liveHeader.value)

const sideLabels = computed(() => {
  if (!props.isOwn) return []
  return (props.members[0]?.length ?? 0) > 1 ? ['Ваша пара', 'Соперники'] : ['Вы', 'Соперник']
})

function spokenLabel([first, second]: Score) {
  if (!props.isOwn) return undefined
  if (first === second) return `Ничья ${first} : ${second}`
  return `Вы ${first > second ? 'выиграли' : 'проиграли'} ${first} : ${second}`
}

const isSaving = ref(false)
const hasFailed = ref(false)

async function submit() {
  const score = scores.value.get(chosen.value ?? '')
  if (!score) return
  isSaving.value = true
  keptHeader.value = liveHeader.value
  hasFailed.value = false
  try {
    await props.save(score)
    emit('saved')
  } catch {
    hasFailed.value = true
    keptHeader.value = undefined
  } finally {
    isSaving.value = false
  }
}
</script>

<template>
  <form class="@container grid min-w-0 grid-cols-1" novalidate @submit.prevent="submit">
    <DialogHeader>
      <DialogTitle>{{ header.title }}</DialogTitle>
      <DialogDescription>{{ header.description }}</DialogDescription>
    </DialogHeader>

    <div class="mt-4 grid grid-cols-2 divide-x rounded-md bg-background py-3">
      <ScoreSide
        v-for="(side, index) in members"
        :key="index"
        :members="side"
        :label="sideLabels[index]"
      />
    </div>

    <div
      v-if="isOwn"
      class="mt-4.5 grid grid-cols-2 gap-2.5 text-center leading-snug font-bold"
      aria-hidden="true"
    >
      <p>Вы выиграли</p>
      <p>Вы проиграли</p>
    </div>
    <div v-if="!rules" class="mt-2.5 grid grid-cols-2 gap-2.5">
      <Skeleton v-for="index in 4" :key="index" class="h-14" />
    </div>
    <RadioGroup
      v-else
      v-model="chosen"
      aria-label="Счёт"
      class="mt-2.5 grid-cols-2 gap-2.5"
      :disabled="isSaving"
    >
      <template v-for="[key, score] in scores" :key="key">
        <p
          v-if="score[0] === score[1]"
          class="col-span-2 mt-1 text-center leading-snug font-bold"
          aria-hidden="true"
        >
          Ничья
        </p>
        <RadioGroupCard
          :value="key"
          :aria-label="spokenLabel(score)"
          class="relative min-h-14 rounded-md border-[1.5px] border-input py-1 text-[1.75rem]/tight font-bold tabular-nums data-[state=checked]:bg-foreground data-[state=checked]:text-white"
          :class="{ 'col-span-2': score[0] === score[1] }"
        >
          {{ key }}
          <CheckIcon
            class="absolute right-2.5 hidden size-5.5 text-primary group-data-[state=checked]/card:block"
          />
        </RadioGroupCard>
      </template>
    </RadioGroup>

    <div class="sticky bottom-0 grid gap-2 bg-card pt-4 pb-5">
      <p v-if="hasFailed" role="alert" class="text-sm text-destructive">
        Couldn't save the score. Check your connection and try again.
      </p>
      <Button type="submit" size="lg" :disabled="isSaving || !chosen || chosen === savedKey">
        Сохранить {{ chosen ?? 'счёт' }}
      </Button>
    </div>
  </form>
</template>
