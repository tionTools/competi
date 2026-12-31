<script setup lang="ts">
import { useField, useForm } from 'vee-validate'
import { computed, nextTick, ref, useTemplateRef, watch } from 'vue'
import { useI18n } from 'vue-i18n'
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
import FirstRoundPicker from './FirstRoundPicker.vue'
import OpponentPicker from './OpponentPicker.vue'
import { freeSides, sideKey, type TablePick } from './firstRound'
import CheckList from './CheckList.vue'
import { GAME_FORMATS, canPlay, gameNamesBy } from '@/components/common/gameFormats'
import type { SeriesKind, SportRules } from '@/sports/rules'
import PairPicker from './PairPicker.vue'
import ParticipantGames from './ParticipantGames.vue'
import TableGrid from './TableGrid.vue'
import { placesLabel } from '@/components/common/sports'

type Step = 'format' | 'series' | 'tables' | 'participants' | 'pairs' | 'firstRound'

/** The sides are made from the participants, or from the pairs in 2x2. */
type FormValues = Omit<NewGame, 'sides' | 'firstRound'> & {
  participants: string[]
  pairs: string[][]
}

const PICTURES: Record<GameFormat, string> = { '1x1': single, '2x2': double }

const SERIES_KINDS: SeriesKind[] = ['wins', 'matches']

const props = defineProps<{ competition: Competition; rules: SportRules }>()
const emit = defineEmits<{ created: [id: string] }>()

const { t } = useI18n()

const formats = Object.keys(props.rules.formats) as GameFormat[]
const seriesOf = (format: GameFormat) => props.rules.formats[format] ?? []

const creatorStore = useCreatorStore()
const form = useTemplateRef('form')
const heading = useTemplateRef('heading')

const chosenStep = ref(0)
/** Errors stay hidden until the current step is submitted. */
const isSubmitted = ref(false)
const hasFailed = ref(false)

const allTables = computed(() => props.competition.tables)
const isEveryTable = computed(() => tables.value.length === allTables.value.length)
const eligible = computed(
  () => new Map(props.competition.participants.filter(canPlay).map((p) => [p.number, p])),
)

const playing = computed(() => gameNamesBy(props.competition.games, (game) => game.sides.flat()))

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
  ...(hasFirstRound.value ? (['firstRound'] as const) : []),
])
// Someone may leave while the dialog is open, and the last step goes away.
const stepIndex = computed(() => Math.min(chosenStep.value, steps.value.length - 1))
const step = computed(() => steps.value[stepIndex.value]!)
const isLastStep = computed(() => stepIndex.value === steps.value.length - 1)
const { value: tables, errorMessage: tablesError } = useField<number[]>(
  'tables',
  (chosen) => chosen.length > 0 || t(`places.${props.competition.sport}.chooseOne`),
)
const { value: participants, errorMessage: participantsError } = useField<string[]>(
  'participants',
  (chosen) => {
    if (chosen.length < minParticipants.value) {
      return t(isPairs.value ? 'newGame.atLeastFour' : 'newGame.atLeastTwo')
    }
    return !isPairs.value || chosen.length % 2 === 0 || t('newGame.odd')
  },
)
const { value: pairs, errorMessage: pairsError } = useField<string[][]>(
  'pairs',
  (made) => !isPairs.value || made.length * 2 === participants.value.length || t('newGame.pairAll'),
)
const sides = computed(() =>
  isPairs.value ? pairs.value : participants.value.map((number) => [number]),
)
/** Two sides at the only table leave nothing to choose. */
const hasFirstRound = computed(
  () => tables.value.length > 1 || participants.value.length !== minParticipants.value,
)
const busyTables = computed(
  () =>
    new Set(
      props.competition.games.flatMap(({ rounds }) =>
        rounds.flatMap(({ matches }) => matches.flatMap(({ table }) => table ?? [])),
      ),
    ),
)
const allPicks = ref<TablePick[]>([])
const picks = computed({
  get: () => {
    const keys = new Set(sides.value.map(sideKey))
    return allPicks.value.filter(
      (pick) =>
        tables.value.includes(pick.table) &&
        !busyTables.value.has(pick.table) &&
        pick.sides.every((side) => keys.has(sideKey(side))),
    )
  },
  set: (value) => (allPicks.value = value),
})

const openTable = ref<number>()
const draft = ref<string[][]>([])
/** The table whose opponents are being chosen. */
const editedTable = computed(() => {
  const table = openTable.value
  return step.value === 'firstRound' &&
    table !== undefined &&
    tables.value.includes(table) &&
    !busyTables.value.has(table)
    ? table
    : undefined
})
const opponents = computed(() => {
  if (editedTable.value === undefined) return []
  const saved = new Set(
    picks.value.find(({ table }) => table === editedTable.value)?.sides.map(sideKey),
  )
  const free = freeSides(sides.value, picks.value, editedTable.value)
  return [
    ...free.filter((side) => saved.has(sideKey(side))),
    ...free.filter((side) => !saved.has(sideKey(side))),
  ]
})
const chosenOpponents = computed({
  get: () => {
    const keys = new Set(opponents.value.map(sideKey))
    return draft.value.filter((side) => keys.has(sideKey(side)))
  },
  set: (value) => (draft.value = value),
})

const chosenParticipants = computed(() =>
  participants.value.flatMap((number) => eligible.value.get(number) ?? []),
)

const unpairedCount = computed(() => participants.value.length - pairs.value.length * 2)

const seriesGroups = computed(() =>
  SERIES_KINDS.map((kind) => ({
    kind,
    options: seriesOf(format.value).filter((value) => props.rules.series[value]?.kind === kind),
  })).filter(({ options }) => options.length > 0),
)

const error = computed(() => {
  if (!isSubmitted.value) return undefined
  if (step.value === 'tables') return tablesError.value
  if (step.value === 'participants') return participantsError.value ?? tablesError.value
  return step.value === 'pairs' || step.value === 'firstRound'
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
const title = computed(() => {
  const { sport } = props.competition
  if (editedTable.value !== undefined) {
    return t(`places.${sport}.numbered`, { table: editedTable.value })
  }
  return t(step.value === 'tables' ? `places.${sport}.many` : `newGame.steps.${step.value}`)
})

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
  chosenStep.value = index
  openTable.value = undefined
  isSubmitted.value = false
  hasFailed.value = false
  await nextTick()
  heading.value?.focus()
}

async function editTable(table: number) {
  draft.value = picks.value.find((pick) => pick.table === table)?.sides ?? []
  openTable.value = table
  await nextTick()
  heading.value?.focus()
}

async function closeTable() {
  const table = openTable.value
  openTable.value = undefined
  await nextTick()
  const place = form.value?.querySelector<HTMLElement>(`[data-table="${table}"]`)
  place?.focus()
}

async function saveTable(table: number) {
  if (chosenOpponents.value.length !== 2) return
  picks.value = [
    ...picks.value.filter((pick) => pick.table !== table),
    { table, sides: chosenOpponents.value },
  ]
  await closeTable()
}

const create = handleSubmit(async (values) => {
  hasFailed.value = false
  const { format, series, tables } = values
  const keys = sides.value.map(sideKey)
  const firstRound = picks.value.map(({ table, sides: [a = [], b = []] }) => ({
    table,
    sides: [keys.indexOf(sideKey(a)), keys.indexOf(sideKey(b))] satisfies [number, number],
  }))
  try {
    const game = { format, series, tables, sides: sides.value, firstRound }
    emit('created', await creatorStore.createGame(game))
  } catch {
    hasFailed.value = true
  }
})

async function submit(event: Event) {
  event.preventDefault()
  if (editedTable.value !== undefined) return saveTable(editedTable.value)
  if (isLastStep.value) {
    isSubmitted.value = true
    await create(event)
  } else if (step.value !== 'firstRound') {
    const { valid } = await validateField(step.value)
    if (valid) return goTo(stepIndex.value + 1)
    isSubmitted.value = true
  }
  await focusFirstInvalid(form.value)
}
</script>

<template>
  <form ref="form" class="flex min-h-0 min-w-0 flex-col" novalidate @submit="submit">
    <div class="flex gap-1.25">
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
        {{ t('newGame.step', { step: stepIndex + 1, total: steps.length }) }}
      </p>
    </div>

    <div
      v-if="step === 'tables'"
      class="-mb-1 flex min-h-11 items-center justify-between gap-2 text-[0.9375rem]"
    >
      <p>{{ t('common.selected', { count: tables.length, total: allTables.length }) }}</p>
      <Button
        v-if="allTables.length > 1"
        type="button"
        variant="link"
        class="px-0 text-[0.9375rem] -outline-offset-3"
        @click="tables = isEveryTable ? [] : allTables"
      >
        {{ t(isEveryTable ? 'common.selectNone' : 'common.selectAll') }}
      </Button>
    </div>
    <div
      v-else-if="step === 'participants' || step === 'pairs'"
      class="mt-2 flex flex-wrap items-baseline justify-between gap-x-2"
    >
      <template v-if="step === 'participants'">
        <p class="font-bold">
          {{ t('common.selected', { count: participants.length, total: eligible.size }) }}
        </p>
        <p class="text-sm text-muted-foreground">
          {{ t(isPairs ? 'newGame.minPairs' : 'newGame.minSingles') }}
        </p>
      </template>
      <template v-else>
        <p class="font-bold">
          {{
            t('newGame.pairsReady', {
              count: pairs.length,
              total: Math.floor(participants.length / 2),
            })
          }}
        </p>
        <p class="text-sm text-muted-foreground">
          {{
            unpairedCount > 0
              ? t('newGame.unpaired', { count: unpairedCount })
              : t('newGame.allPaired')
          }}
        </p>
      </template>
    </div>

    <div
      v-else-if="editedTable !== undefined"
      class="mt-2 flex items-baseline justify-between gap-x-2"
    >
      <p class="font-bold">{{ t(isPairs ? 'newGame.choosePairs' : 'newGame.chooseOpponents') }}</p>
      <p class="text-[0.9375rem] font-bold text-muted-foreground">
        {{ t('newGame.ofTwo', { count: chosenOpponents.length }) }}
      </p>
    </div>
    <p
      v-else-if="step === 'firstRound'"
      class="mt-2 text-[0.9375rem]/snug text-pretty text-muted-foreground"
    >
      {{ t(isPairs ? 'newGame.playingPairs' : 'newGame.playingSingles') }}
    </p>

    <div
      :key="`${step}-${editedTable}`"
      class="-mx-1.5 mt-2.5 min-h-0 flex-1 overflow-y-auto overscroll-contain px-1.5 pb-1"
    >
      <template v-if="step === 'format'">
        <RadioGroup v-model="format" class="grid-cols-2 gap-2.5">
          <ChoiceCard
            v-for="value in formats"
            :key="value"
            :value="value"
            class="gap-1 px-1 pt-7 pb-4"
          >
            <img :src="PICTURES[value]" alt="" class="h-13 w-27" />
            <span class="text-3xl/tight">{{ GAME_FORMATS[value].label }}</span>
            {{ t(`formats.${value}.name`) }}
          </ChoiceCard>
          <ChoiceCard
            value="team"
            disabled
            class="col-span-2 min-h-14 flex-row justify-start gap-2.5 border-border px-3.5 py-2"
          >
            <GroupIcon class="size-6" />
            {{ t('formats.team') }}
            <span class="ml-auto rounded-sm bg-muted px-2 py-1 text-sm">{{
              t('common.soon')
            }}</span>
          </ChoiceCard>
        </RadioGroup>
        <p class="mt-3.5 flex gap-2.5 rounded-lg bg-background p-3 leading-snug">
          <BookIcon class="mt-px size-5 shrink-0" />
          {{ t(`formats.${format}.text`) }}
        </p>
      </template>

      <template v-else-if="step === 'series'">
        <RadioGroup v-model="series" class="grid-cols-2 gap-2.5">
          <template v-for="{ kind, options } in seriesGroups" :key="kind">
            <p class="col-span-2 text-[0.9375rem] font-bold text-muted-foreground not-first:mt-2">
              {{ t(`newGame.kinds.${kind}`) }}
            </p>
            <ChoiceCard
              v-for="value in options"
              :key="value"
              :value="value"
              class="min-h-17 items-start pr-7 pl-3 text-left"
            >
              {{ t(`${rules.series[value]?.texts}.label`) }}
            </ChoiceCard>
          </template>
        </RadioGroup>
        <p class="mt-3.5 flex gap-2.5 rounded-lg bg-background p-3 leading-snug">
          <BookIcon class="mt-px size-5 shrink-0" />
          {{ t(`${rules.series[series]?.texts}.description`) }}
        </p>
      </template>

      <template v-else-if="step === 'tables'">
        <TableGrid
          v-model="tables"
          :tables="allTables"
          :games="competition.games"
          :is-invalid="!!error"
        />
        <p
          v-if="competition.games.length > 0"
          class="mt-3 text-[0.9375rem]/snug text-muted-foreground"
        >
          {{ t(`places.${competition.sport}.busyHint`) }}
        </p>
      </template>

      <CheckList
        v-else-if="step === 'participants' && eligible.size > 0"
        v-model="participants"
        :options="[...eligible.keys()]"
        :all-label="t('newGame.everyone')"
        :disabled="isSubmitting"
        :is-invalid="!!error"
      >
        <template #default="{ option }">
          <span class="grid min-w-0 flex-1 gap-0.5 py-1">
            <ParticipantName :participant="eligible.get(option)!" class="font-bold" />
            <ParticipantGames v-if="playing.has(option)" :names="playing.get(option) ?? []" />
          </span>
        </template>
      </CheckList>
      <PairPicker
        v-else-if="step === 'pairs'"
        v-model="pairs"
        :participants="chosenParticipants"
        :disabled="isSubmitting"
        :is-invalid="!!error"
      />
      <OpponentPicker
        v-else-if="editedTable !== undefined"
        v-model="chosenOpponents"
        :sides="opponents"
        :participants="eligible"
      />
      <FirstRoundPicker
        v-else-if="step === 'firstRound'"
        v-model="picks"
        :tables="tables"
        :busy-tables="busyTables"
        :side-count="sides.length"
        :participants="eligible"
        :sport="competition.sport"
        :disabled="isSubmitting"
        @edit="editTable"
      />
      <p v-else class="text-muted-foreground">{{ t('newGame.nobody') }}</p>
    </div>

    <p
      v-if="isLastStep && editedTable === undefined"
      class="mt-2 border-t pt-2 text-center text-sm text-balance text-muted-foreground"
    >
      <b class="text-foreground">{{ GAME_FORMATS[format].label }}</b>
      · {{ t(`${rules.series[series]?.texts}.label`) }} ·
      {{
        step === 'firstRound'
          ? t('newGame.participants', { count: participants.length })
          : placesLabel(competition.sport, tables)
      }}
    </p>
    <p
      v-if="message"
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
        @click="editedTable === undefined ? goTo(stepIndex - 1) : closeTable()"
      >
        <BackIcon class="size-4.5" />
        {{ t('common.back') }}
      </Button>
      <Button
        type="submit"
        size="lg"
        class="min-w-0 px-1 only:col-span-2 has-[>svg]:px-1"
        :disabled="isSubmitting || (editedTable !== undefined && chosenOpponents.length !== 2)"
      >
        <template v-if="isSubmitting">
          <LoadingIcon class="size-4.5 motion-safe:animate-spin" />
          {{ t('newGame.creating') }}
        </template>
        <template v-else-if="editedTable !== undefined">{{ t('newGame.done') }}</template>
        <template v-else-if="isLastStep">{{ t('newGame.create') }}</template>
        <template v-else>
          {{ t('newGame.next') }}
          <NextIcon class="size-4.5" />
        </template>
      </Button>
    </div>
  </form>
</template>
