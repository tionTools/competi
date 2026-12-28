<script setup lang="ts">
import { ArrowLeft, ArrowRight, Users } from '@lucide/vue'
import { useField, useForm } from 'vee-validate'
import { computed, nextTick, ref, useId, useTemplateRef, watch } from 'vue'
import ParticipantName from '@/components/common/ParticipantName.vue'
import { Button } from '@/components/ui/button'
import { RadioGroup, RadioGroupCard } from '@/components/ui/radio-group'
import { focusFirstInvalid } from '@/lib/forms'
import { useCreatorStore } from '@/stores/creator'
import type { Competition, GameFormat, NewGame } from '@/types/shared/competition'
import CheckList from './CheckList.vue'
import { GAME_FORMATS, canPlay } from '@/components/common/gameFormats'
import { useSportRules } from '@/sports/rules'
import PairPicker from './PairPicker.vue'
import TableGrid from './TableGrid.vue'
import { PLACE_LABELS } from '@/components/common/sports'

type Step = 'format' | 'series' | 'tables' | 'participants' | 'pairs'

/** The sides are made from the participants, or from the pairs in 2x2. */
type FormValues = Omit<NewGame, 'sides'> & { participants: string[]; pairs: string[][] }

const props = defineProps<{ competition: Competition }>()
const emit = defineEmits<{ created: [id: string] }>()

const rules = useSportRules()
const formats = Object.keys(rules.formats) as GameFormat[]
const seriesOf = (format: GameFormat) => rules.formats[format] ?? []

const creatorStore = useCreatorStore()
const form = useTemplateRef('form')
const heading = useTemplateRef('heading')
const errorId = useId()

const stepIndex = ref(0)
/** Errors stay hidden until the current step is submitted. */
const isSubmitted = ref(false)
const hasFailed = ref(false)

const places = computed(() => PLACE_LABELS[props.competition.sport])
const allTables = computed(() => props.competition.tables)
const isEveryTable = computed(() => tables.value.length === allTables.value.length)
const eligible = computed(
  () => new Map(props.competition.participants.filter(canPlay).map((p) => [p.number, p])),
)

const { handleSubmit, isSubmitting, validateField } = useForm<FormValues>({
  initialValues: {
    format: formats[0],
    series: seriesOf(formats[0]!)[0],
    tables: allTables.value,
    participants: [],
    pairs: [],
  },
})
const { value: format } = useField<NewGame['format']>('format')
const { value: series } = useField<NewGame['series']>('series')
const isPairs = computed(() => format.value === '2x2')
const steps = computed<Step[]>(() => [
  'format',
  'series',
  'tables',
  'participants',
  ...(isPairs.value ? (['pairs'] as const) : []),
])
const step = computed(() => steps.value[stepIndex.value]!)
const isLastStep = computed(() => stepIndex.value === steps.value.length - 1)
const { value: tables, errorMessage: tablesError } = useField<number[]>(
  'tables',
  (chosen) => chosen.length > 0 || `Выберите хотя бы ${places.value.atLeastOne}`,
)
const { value: participants, errorMessage: participantsError } = useField<string[]>(
  'participants',
  (chosen) => {
    const { label, sideSize } = GAME_FORMATS[format.value]
    if (chosen.length < sideSize * 2) {
      return `Для игры ${label} нужно участников: ${sideSize * 2} или больше`
    }
    return chosen.length % sideSize === 0 || `Для игры ${label} нужно чётное число участников`
  },
)
const { value: pairs, errorMessage: pairsError } = useField<string[][]>(
  'pairs',
  (made) =>
    !isPairs.value ||
    made.length * 2 === participants.value.length ||
    'Распределите всех участников по парам',
)
const chosenParticipants = computed(() =>
  participants.value.flatMap((number) => eligible.value.get(number) ?? []),
)

const error = computed(() => {
  if (!isSubmitted.value) return undefined
  if (step.value === 'tables') return tablesError.value
  if (step.value === 'participants') return participantsError.value ?? tablesError.value
  return step.value === 'pairs'
    ? (participantsError.value ?? tablesError.value ?? pairsError.value)
    : undefined
})
const title = computed(
  () =>
    ({
      format: 'Формат',
      series: 'Сколько играть',
      tables: places.value.many,
      participants: 'Участники',
      pairs: 'Пары',
    })[step.value],
)

watch(format, (chosen) => {
  const offered = seriesOf(chosen)
  if (!offered.includes(series.value)) series.value = offered[0]!
})
watch(allTables, (existing) => {
  tables.value = tables.value.filter((table) => existing.includes(table))
})
watch(eligible, (numbers) => {
  if (participants.value.some((number) => !numbers.has(number))) {
    participants.value = participants.value.filter((number) => numbers.has(number))
  }
})
watch(participants, (chosen) => {
  pairs.value = pairs.value.filter((pair) => pair.every((number) => chosen.includes(number)))
})

async function goTo(index: number) {
  stepIndex.value = index
  isSubmitted.value = false
  hasFailed.value = false
  await nextTick()
  heading.value?.focus()
}

const create = handleSubmit(async ({ participants, pairs, ...options }) => {
  hasFailed.value = false
  const sides = isPairs.value ? pairs : participants.map((number) => [number])
  try {
    emit('created', await creatorStore.createGame({ ...options, sides }))
  } catch {
    hasFailed.value = true
  }
})

async function submit(event: Event) {
  event.preventDefault()
  if (isLastStep.value) {
    isSubmitted.value = true
    await create(event)
  } else {
    const { valid } = await validateField(step.value)
    if (valid) return goTo(stepIndex.value + 1)
    isSubmitted.value = true
  }
  await focusFirstInvalid(form.value)
}
</script>

<template>
  <form ref="form" class="flex min-h-0 min-w-0 flex-col gap-6" novalidate @submit="submit">
    <div class="-mx-6 grid min-h-0 grid-cols-1 gap-3 overflow-y-auto px-6 pb-1">
      <div class="flex items-center justify-between gap-2">
        <h3 ref="heading" tabindex="-1" class="text-lg font-semibold outline-none">
          <span class="sr-only">Шаг {{ stepIndex + 1 }} из {{ steps.length }}:</span>
          {{ title }}
        </h3>
        <Button
          v-if="step === 'tables' && allTables.length > 1"
          type="button"
          variant="link"
          class="-my-2 px-0"
          @click="tables = isEveryTable ? [] : allTables"
        >
          {{ isEveryTable ? 'Снять все' : 'Выбрать все' }}
        </Button>
      </div>

      <RadioGroup v-if="step === 'format'" v-model="format" aria-label="Формат" class="grid-cols-2">
        <RadioGroupCard v-for="value in formats" :key="value" :value="value">
          <span
            class="grid size-12 place-items-center rounded-full bg-muted text-base font-semibold text-muted-foreground transition-colors group-data-[state=checked]/card:bg-primary group-data-[state=checked]/card:text-primary-foreground"
            >{{ GAME_FORMATS[value].label }}</span
          >
          {{ GAME_FORMATS[value].description }}
        </RadioGroupCard>
        <RadioGroupCard value="team" disabled class="relative col-span-2">
          <span
            class="grid size-12 place-items-center rounded-full bg-muted text-base font-semibold text-muted-foreground transition-colors group-data-[state=checked]/card:bg-primary group-data-[state=checked]/card:text-primary-foreground"
            ><Users class="size-5"
          /></span>
          Командная
          <span class="absolute top-2 right-2 text-xs">Скоро</span>
        </RadioGroupCard>
      </RadioGroup>
      <div v-else-if="step === 'series'" class="grid gap-3">
        <RadioGroup v-model="series" aria-label="Сколько играть" class="grid-cols-2">
          <RadioGroupCard
            v-for="value in seriesOf(format)"
            :key="value"
            :value="value"
            class="min-h-16"
          >
            {{ rules.series[value]?.label }}
          </RadioGroupCard>
        </RadioGroup>
        <p class="min-h-15 text-sm text-muted-foreground" aria-live="polite">
          {{ rules.series[series]?.description }}
        </p>
      </div>

      <TableGrid
        v-else-if="step === 'tables'"
        v-model="tables"
        :tables="allTables"
        :label="places.one"
        :games="competition.games"
        :error-id="error && errorId"
      />

      <CheckList
        v-else-if="step === 'participants' && eligible.size > 0"
        v-model="participants"
        :options="[...eligible.keys()]"
        all-label="Все участники"
        :disabled="isSubmitting"
        :error-id="error && errorId"
      >
        <template #default="{ option }">
          <ParticipantName :participant="eligible.get(option)!" class="flex-1 font-bold" />
        </template>
      </CheckList>
      <PairPicker
        v-else-if="step === 'pairs'"
        v-model="pairs"
        :participants="chosenParticipants"
        :disabled="isSubmitting"
        :error-id="error && errorId"
      />
      <p v-else class="text-muted-foreground">Подтверждённых участников пока нет.</p>
    </div>

    <div class="grid gap-2">
      <p v-if="error" :id="errorId" role="alert" class="text-sm text-destructive">{{ error }}</p>
      <p v-if="hasFailed" role="alert" class="text-sm text-destructive">
        Couldn't create the game. Check your connection and try again.
      </p>
      <div class="flex justify-center gap-2 pb-4" aria-hidden="true">
        <span
          v-for="(name, index) in steps"
          :key="name"
          class="h-2 rounded-full transition-all"
          :class="index === stepIndex ? 'w-6 bg-foreground' : 'w-2 bg-foreground/20'"
        />
      </div>
      <div class="flex gap-2">
        <Button
          v-if="stepIndex > 0"
          type="button"
          size="lg"
          variant="outline"
          class="flex-1"
          :disabled="isSubmitting"
          @click="goTo(stepIndex - 1)"
        >
          <ArrowLeft />
          Назад
        </Button>
        <Button type="submit" size="lg" class="flex-1" :disabled="isSubmitting">
          {{ isLastStep ? 'Создать' : 'Далее' }}
          <ArrowRight v-if="!isLastStep" />
        </Button>
      </div>
    </div>
  </form>
</template>
