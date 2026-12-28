<script setup lang="ts">
import { useField, useForm } from 'vee-validate'
import { computed, nextTick, ref, useId, useTemplateRef, watch } from 'vue'
import double from '@/assets/game-double.svg'
import single from '@/assets/game-single.svg'
import ParticipantName from '@/components/common/ParticipantName.vue'
import BackIcon from '@/components/icons/BackIcon.vue'
import BookIcon from '@/components/icons/BookIcon.vue'
import GroupIcon from '@/components/icons/GroupIcon.vue'
import LoadingIcon from '@/components/icons/LoadingIcon.vue'
import NextIcon from '@/components/icons/NextIcon.vue'
import WarningIcon from '@/components/icons/WarningIcon.vue'
import { Button } from '@/components/ui/button'
import { RadioGroup } from '@/components/ui/radio-group'
import { focusFirstInvalid } from '@/lib/forms'
import { useCreatorStore } from '@/stores/creator'
import type { Competition, GameFormat, NewGame } from '@/types/shared/competition'
import ChoiceCard from './ChoiceCard.vue'
import CheckList from './CheckList.vue'
import { GAME_FORMATS, canPlay } from '@/components/common/gameFormats'
import { useSportRules, type SeriesKind } from '@/sports/rules'
import PairPicker from './PairPicker.vue'
import TableGrid from './TableGrid.vue'
import { PLACE_LABELS, placesLabel } from '@/components/common/sports'

type Step = 'format' | 'series' | 'tables' | 'participants' | 'pairs'

/** The sides are made from the participants, or from the pairs in 2x2. */
type FormValues = Omit<NewGame, 'sides'> & { participants: string[]; pairs: string[][] }

const FORMAT_DETAILS: Record<GameFormat, { image: string; text: string }> = {
  '1x1': {
    image: single,
    text: 'Каждый играет за себя. На последнем шаге вы выберете участников.',
  },
  '2x2': {
    image: double,
    text: 'Участники играют по двое. На последнем шаге вы составите пары.',
  },
}

const SERIES_KINDS: Record<SeriesKind, string> = {
  wins: 'До нужного числа побед',
  matches: 'Фиксированное число матчей',
}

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
defineExpose({ isSubmitting })

const { value: format } = useField<NewGame['format']>('format')
const { value: series } = useField<NewGame['series']>('series')
const isPairs = computed(() => format.value === '2x2')
const minParticipants = computed(() => GAME_FORMATS[format.value].sideSize * 2)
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
    if (chosen.length < minParticipants.value) {
      return `Выберите хотя бы ${isPairs.value ? 'четырёх' : 'двух'} участников`
    }
    return (
      !isPairs.value ||
      chosen.length % 2 === 0 ||
      'Для парной игры выберите ещё одного участника или снимите одну отметку'
    )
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

const unpairedCount = computed(() => participants.value.length - pairs.value.length * 2)

const seriesGroups = computed(() =>
  (Object.keys(SERIES_KINDS) as SeriesKind[])
    .map((kind) => ({
      kind,
      options: seriesOf(format.value).filter((value) => rules.series[value]?.kind === kind),
    }))
    .filter(({ options }) => options.length > 0),
)

const error = computed(() => {
  if (!isSubmitted.value) return undefined
  if (step.value === 'tables') return tablesError.value
  if (step.value === 'participants') return participantsError.value ?? tablesError.value
  return step.value === 'pairs'
    ? (participantsError.value ?? tablesError.value ?? pairsError.value)
    : undefined
})
const message = computed(
  () =>
    error.value ??
    (hasFailed.value
      ? "Couldn't create the game. Check your connection and try again."
      : undefined),
)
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
  <form ref="form" class="flex min-h-0 min-w-0 flex-col" novalidate @submit="submit">
    <div class="flex gap-1.25" aria-hidden="true">
      <span
        v-for="(name, index) in steps"
        :key="name"
        class="h-1.5 flex-1 rounded-full"
        :class="
          index === stepIndex
            ? 'bg-foreground'
            : index < stepIndex
              ? 'bg-foreground/35'
              : 'bg-muted'
        "
      />
    </div>
    <div class="mt-2.5 flex items-center justify-between gap-2">
      <h3 ref="heading" tabindex="-1" class="text-[1.375rem]/tight font-bold outline-none">
        {{ title }}
      </h3>
      <p class="text-[0.9375rem] font-bold whitespace-nowrap text-muted-foreground">
        Шаг {{ stepIndex + 1 }} из {{ steps.length }}
      </p>
    </div>

    <div
      v-if="step === 'tables'"
      class="-mb-1 flex min-h-11 items-center justify-between gap-2 text-[0.9375rem]"
    >
      <p aria-live="polite">Выбрано {{ tables.length }} из {{ allTables.length }}</p>
      <Button
        v-if="allTables.length > 1"
        type="button"
        variant="link"
        class="px-0 text-[0.9375rem] -outline-offset-3"
        @click="tables = isEveryTable ? [] : allTables"
      >
        {{ isEveryTable ? 'Снять все' : 'Выбрать все' }}
      </Button>
    </div>
    <div
      v-else-if="step === 'participants' || step === 'pairs'"
      class="mt-2 flex flex-wrap items-baseline justify-between gap-x-2"
      aria-live="polite"
    >
      <template v-if="step === 'participants'">
        <p class="font-bold">Выбрано {{ participants.length }} из {{ eligible.size }}</p>
        <p class="text-sm text-muted-foreground">
          {{ isPairs ? 'От 4, чётное число' : 'От 2 участников' }}
        </p>
      </template>
      <template v-else>
        <p class="font-bold">
          Готово {{ pairs.length }} из {{ Math.floor(participants.length / 2) }}
        </p>
        <p class="text-sm text-muted-foreground">
          {{ unpairedCount > 0 ? `Без пары — ${unpairedCount}` : 'Все в парах' }}
        </p>
      </template>
    </div>

    <div
      :key="step"
      class="-mx-1.5 mt-2.5 min-h-0 flex-1 overflow-y-auto overscroll-contain px-1.5 pb-1"
    >
      <template v-if="step === 'format'">
        <RadioGroup v-model="format" aria-label="Формат" class="grid-cols-2 gap-2.5">
          <ChoiceCard
            v-for="value in formats"
            :key="value"
            :value="value"
            class="gap-1 px-1 pt-7 pb-4"
          >
            <img :src="FORMAT_DETAILS[value].image" alt="" class="h-13 w-27" />
            <span class="text-3xl/tight">{{ GAME_FORMATS[value].label }}</span>
            {{ GAME_FORMATS[value].description }}
          </ChoiceCard>
          <ChoiceCard
            value="team"
            disabled
            class="col-span-2 min-h-14 flex-row justify-start gap-2.5 border-border px-3.5 py-2"
          >
            <GroupIcon class="size-6" />
            Командная
            <span class="ml-auto rounded-sm bg-muted px-2 py-1 text-sm">Скоро</span>
          </ChoiceCard>
        </RadioGroup>
        <p class="mt-3.5 flex gap-2.5 rounded-lg bg-background p-3 leading-snug" aria-live="polite">
          <BookIcon class="mt-px size-5 shrink-0" />
          {{ FORMAT_DETAILS[format].text }}
        </p>
      </template>

      <template v-else-if="step === 'series'">
        <RadioGroup v-model="series" aria-label="Сколько играть" class="grid-cols-2 gap-2.5">
          <template v-for="{ kind, options } in seriesGroups" :key="kind">
            <p
              class="col-span-2 text-[0.9375rem] font-bold text-muted-foreground not-first:mt-2"
              aria-hidden="true"
            >
              {{ SERIES_KINDS[kind] }}
            </p>
            <ChoiceCard
              v-for="value in options"
              :key="value"
              :value="value"
              class="min-h-17 items-start pr-7 pl-3 text-left"
            >
              {{ rules.series[value]?.label }}
            </ChoiceCard>
          </template>
        </RadioGroup>
        <p class="mt-3.5 flex gap-2.5 rounded-lg bg-background p-3 leading-snug" aria-live="polite">
          <BookIcon class="mt-px size-5 shrink-0" />
          {{ rules.series[series]?.description }}
        </p>
      </template>

      <template v-else-if="step === 'tables'">
        <TableGrid
          v-model="tables"
          :tables="allTables"
          :label="places.one"
          :games="competition.games"
          :error-id="error && errorId"
        />
        <p
          v-if="competition.games.length > 0"
          class="mt-3 text-[0.9375rem]/snug text-muted-foreground"
        >
          Можно выбрать и занятые {{ places.many.toLowerCase() }}. Игры пройдут по очереди.
        </p>
      </template>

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
      <p v-else class="text-muted-foreground">Принятых участников пока нет.</p>
    </div>

    <p
      v-if="isLastStep"
      class="mt-2 border-t pt-2 text-center text-sm text-balance text-muted-foreground"
    >
      <b class="text-foreground">{{ GAME_FORMATS[format].label }}</b>
      · {{ rules.series[series]?.label }} · {{ placesLabel(competition.sport, tables) }}
    </p>
    <p
      v-if="message"
      :id="errorId"
      role="alert"
      class="mt-2.5 flex gap-2 rounded-md border border-alert-foreground/30 bg-alert p-2.5 text-[0.9375rem]/snug font-bold text-alert-foreground"
    >
      <WarningIcon class="size-5 shrink-0" />
      {{ message }}
    </p>
    <div class="mt-3 grid grid-cols-[minmax(0,1fr)_minmax(0,1.12fr)] gap-2 pb-0.75">
      <Button
        v-if="stepIndex > 0"
        type="button"
        size="lg"
        variant="outline"
        class="min-w-0 px-1 has-[>svg]:px-1"
        :disabled="isSubmitting"
        @click="goTo(stepIndex - 1)"
      >
        <BackIcon class="size-4.5" />
        Назад
      </Button>
      <Button
        type="submit"
        size="lg"
        class="min-w-0 px-1 only:col-span-2 has-[>svg]:px-1"
        :disabled="isSubmitting"
      >
        <template v-if="isSubmitting">
          <LoadingIcon class="size-4.5 motion-safe:animate-spin" />
          Создаём
        </template>
        <template v-else-if="isLastStep">Создать</template>
        <template v-else>
          Далее
          <NextIcon class="size-4.5" />
        </template>
      </Button>
    </div>
  </form>
</template>
