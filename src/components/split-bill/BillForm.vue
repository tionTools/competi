<script setup lang="ts">
import { computed, nextTick, ref, useId, useTemplateRef, watch } from 'vue'
import { participantName } from '@/components/common/labels'
import { participantColor } from '@/components/common/participantColor'
import { PLACE_LABELS } from '@/components/common/sports'
import ChevronIcon from '@/components/icons/ChevronIcon.vue'
import ClockIcon from '@/components/icons/ClockIcon.vue'
import WarningIcon from '@/components/icons/WarningIcon.vue'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Checkbox, CheckboxCard } from '@/components/ui/checkbox'
import { Label } from '@/components/ui/label'
import { focusFirstInvalid } from '@/lib/forms'
import type { Competition } from '@/types/shared/competition'
import AmountField from './AmountField.vue'
import LateField from './LateField.vue'
import {
  formatDuration,
  formatRentTime,
  parseAmount,
  rentTime,
  splitBill,
  type Bill,
  type BillDraft,
} from './bill'

type Field = 'total' | 'rate' | 'tables' | 'people' | 'late'

const props = defineProps<{ competition: Competition }>()
const emit = defineEmits<{ split: [bill: Bill] }>()
const draft = defineModel<BillDraft>({ required: true })

const form = useTemplateRef('form')
const id = useId()
const errorId = `${id}-error`
const lateErrorId = `${id}-late-error`

const isSubmitted = ref(false)
/** Whose lateness is being changed. */
const opened = ref<string>()

const places = computed(() => PLACE_LABELS[props.competition.sport])
const manyPlaces = computed(() => places.value.many.toLowerCase())
const total = computed(() => parseAmount(draft.value.total))
const rate = computed(() => parseAmount(draft.value.rate))
const tables = computed(() =>
  props.competition.tables.filter((table) => !draft.value.skippedTables.includes(table)),
)
const time = computed(() => rentTime(total.value, rate.value, tables.value.length))
const isTimeKnown = computed(() => time.value.minutes > 0)

const people = computed(() =>
  props.competition.participants
    .filter(({ isConfirmed }) => isConfirmed)
    .map((participant) => {
      const late = draft.value.late[participant.number] ?? 0
      const minutes = time.value.minutes - late
      const isIn = !draft.value.skippedPeople.includes(participant.number)
      return {
        participant,
        late,
        minutes,
        isIn,
        isTooLate: isIn && isTimeKnown.value && minutes <= 0,
      }
    }),
)
const payers = computed(() => people.value.filter(({ isIn }) => isIn))
const isEveryoneIn = computed(() => payers.value.length === people.value.length)

const estimate = computed(() => {
  if (tables.value.length === 0) return `Выберите ${manyPlaces.value}`
  if (!total.value || !rate.value) return 'Укажите сумму и тариф'
  return isTimeKnown.value ? undefined : 'Проверьте сумму и тариф'
})

// Not vee-validate: its rules don't run again when another field changes, and here they depend on each other.
const problem = computed<{ field: Field; text: string } | undefined>(() => {
  if (!total.value) {
    return { field: 'total', text: 'Введите сумму больше нуля, до двух знаков после запятой.' }
  }
  if (!rate.value) {
    return {
      field: 'rate',
      text: `Укажите цену часа за ${places.value.atLeastOne}, до двух знаков после запятой.`,
    }
  }
  if (tables.value.length === 0) {
    return { field: 'tables', text: `Выберите хотя бы ${places.value.atLeastOne}.` }
  }
  if (!isTimeKnown.value) {
    return {
      field: 'total',
      text: `Получилось меньше минуты или больше суток. Проверьте сумму, тариф и ${manyPlaces.value}.`,
    }
  }
  if (payers.value.length === 0) {
    return { field: 'people', text: 'Выберите, кто платит за аренду.' }
  }
  return payers.value.some(({ isTooLate }) => isTooLate)
    ? { field: 'late', text: 'Опоздание должно быть меньше времени аренды.' }
    : undefined
})
const shown = computed(() => (isSubmitted.value ? problem.value : undefined))

watch(
  () => time.value.minutes,
  () => (opened.value = undefined),
)

const without = <T>(list: T[], item: T) => list.filter((other) => other !== item)

function toggleTable(table: number) {
  const { skippedTables } = draft.value
  draft.value.skippedTables = skippedTables.includes(table)
    ? without(skippedTables, table)
    : [...skippedTables, table]
}

function togglePerson(number: string) {
  const { skippedPeople } = draft.value
  if (skippedPeople.includes(number)) {
    draft.value.skippedPeople = without(skippedPeople, number)
    return
  }
  draft.value.skippedPeople = [...skippedPeople, number]
  if (opened.value === number) opened.value = undefined
}

function toggleEveryone() {
  opened.value = undefined
  draft.value.skippedPeople = isEveryoneIn.value
    ? people.value.map(({ participant }) => participant.number)
    : []
}

const timeId = (number: string) => `${id}-time-${number}`

async function open(number: string) {
  opened.value = opened.value === number ? undefined : number
  await nextTick()
  document.getElementById(timeId(number))?.closest('li')?.scrollIntoView({ block: 'nearest' })
}

function close(number: string) {
  opened.value = undefined
  document.getElementById(timeId(number))?.focus()
}

function timeLabel({ isIn, late, minutes, isTooLate }: (typeof people.value)[number]) {
  if (!isIn) return '—'
  if (!isTimeKnown.value) return late > 0 ? 'Изменено' : 'Всё время'
  return isTooLate ? 'Проверить' : formatDuration(minutes)
}

function submit() {
  isSubmitted.value = true
  if (problem.value) {
    if (problem.value.field === 'late') {
      opened.value = payers.value.find(({ isTooLate }) => isTooLate)?.participant.number
    }
    return focusFirstInvalid(form.value)
  }
  emit('split', {
    total: total.value,
    rate: rate.value,
    tables: tables.value,
    ...time.value,
    shares: splitBill(total.value, payers.value),
  })
}
</script>

<template>
  <form ref="form" class="flex min-h-0 min-w-0 flex-col" novalidate @submit.prevent="submit">
    <div class="-mx-1.5 min-h-0 flex-1 overflow-y-auto overscroll-contain px-1.5 pt-1 pb-1.5">
      <div class="grid grid-cols-2 gap-3 max-[23rem]:gap-2">
        <AmountField
          v-model="draft.total"
          label="Сумма чека"
          :is-invalid="shown?.field === 'total'"
          :error-id="errorId"
        />
        <AmountField
          v-model="draft.rate"
          :label="`1 ${places.one.toLowerCase()} на час`"
          :is-invalid="shown?.field === 'rate'"
          :error-id="errorId"
        />
      </div>

      <h3 :id="`${id}-tables`" class="mt-4 mb-1.75 font-bold">{{ places.many }} в счёте</h3>
      <div role="group" :aria-labelledby="`${id}-tables`" class="flex flex-wrap gap-2">
        <CheckboxCard
          v-for="table in competition.tables"
          :key="table"
          :model-value="tables.includes(table)"
          :aria-label="`${places.one} ${table}`"
          :aria-invalid="shown?.field === 'tables'"
          :aria-describedby="shown?.field === 'tables' ? errorId : undefined"
          class="h-12 flex-[1_0_26%] rounded-md p-0 text-lg font-bold tabular-nums **:data-[slot=checkbox-card-indicator]:top-1/2 **:data-[slot=checkbox-card-indicator]:-translate-y-1/2"
          @update:model-value="toggleTable(table)"
        >
          {{ table }}
        </CheckboxCard>
      </div>

      <p
        role="status"
        class="mt-3 flex items-center gap-2 rounded-md bg-celebration px-3 py-2.75 font-bold text-celebration-foreground max-[23rem]:gap-1.5 max-[23rem]:px-2 max-[23rem]:text-[0.9375rem]"
      >
        <ClockIcon class="size-5 shrink-0" />
        <template v-if="estimate">{{ estimate }}</template>
        <template v-else>
          Время по чеку
          <span class="ml-auto text-lg/tight whitespace-nowrap max-[23rem]:text-base/tight">{{
            formatRentTime(time)
          }}</span>
        </template>
      </p>

      <div class="mt-1.5 flex min-h-11 items-center justify-between gap-2">
        <h3 :id="`${id}-people`" class="text-[1.0625rem] font-bold">
          Участники
          <span class="ml-1 text-[0.9375rem] font-normal text-muted-foreground">
            {{ payers.length }} из {{ people.length }}
          </span>
        </h3>
        <Button
          v-if="people.length > 1"
          type="button"
          variant="link"
          class="px-0 text-[0.9375rem] font-bold -outline-offset-3"
          @click="toggleEveryone"
        >
          {{ isEveryoneIn ? 'Снять все' : 'Выбрать всех' }}
        </Button>
      </div>
      <p v-if="people.length === 0" class="text-muted-foreground">Принятых участников пока нет.</p>
      <template v-else>
        <p class="mb-2.75 text-[0.9375rem]/snug text-pretty text-muted-foreground">
          {{
            isTimeKnown
              ? 'Если кто-то опоздал, нажмите на время рядом с его именем.'
              : 'Когда появится время по чеку, можно будет отметить опоздания.'
          }}
        </p>
        <ul
          :aria-labelledby="`${id}-people`"
          class="divide-y overflow-hidden rounded-md border bg-card"
        >
          <li
            v-for="(person, index) in people"
            :key="person.participant.number"
            :class="opened === person.participant.number && 'bg-background'"
          >
            <div class="flex min-h-13.5 items-stretch gap-1 pr-1.5">
              <Label class="min-w-0 flex-1 gap-2 py-1 pl-2.5 text-base/tight font-bold">
                <Checkbox
                  :model-value="person.isIn"
                  :aria-invalid="shown?.field === 'people' && index === 0"
                  :aria-describedby="shown?.field === 'people' ? errorId : undefined"
                  @update:model-value="togglePerson(person.participant.number)"
                />
                <span class="truncate" :class="!person.isIn && 'text-muted-foreground'">
                  {{ participantName(person.participant) }}
                </span>
                <Badge :color="participantColor(person.participant.number)">
                  {{ person.participant.number }}
                </Badge>
              </Label>
              <button
                :id="timeId(person.participant.number)"
                type="button"
                class="flex min-w-16 shrink-0 items-center justify-end gap-1 rounded-md px-1 text-[0.9375rem] font-bold whitespace-nowrap tabular-nums -outline-offset-3 focus-visible:outline-3 focus-visible:outline-ring disabled:text-muted-foreground"
                :aria-expanded="opened === person.participant.number"
                :aria-label="`${participantName(person.participant)}, ${timeLabel(person)}. Изменить время`"
                :disabled="!person.isIn || !isTimeKnown"
                @click="open(person.participant.number)"
              >
                <span
                  class="rounded-sm py-1.25"
                  :class="
                    opened === person.participant.number
                      ? 'bg-foreground px-2 text-white'
                      : person.isTooLate
                        ? 'bg-alert px-2 text-alert-foreground'
                        : person.isIn && person.late > 0
                          ? 'bg-accent px-2'
                          : 'px-1'
                  "
                >
                  {{ timeLabel(person) }}
                </span>
                <ChevronIcon
                  v-if="person.isIn && isTimeKnown"
                  class="size-4.25 text-muted-foreground transition-transform"
                  :class="opened === person.participant.number && 'rotate-180'"
                />
              </button>
            </div>
            <div v-if="opened === person.participant.number" class="px-2.5 pb-1.5">
              <div class="flex flex-wrap items-center justify-between gap-1.5">
                <p class="text-[0.9375rem] font-bold">Пришёл позже</p>
                <LateField
                  :model-value="person.late"
                  :is-invalid="person.isTooLate"
                  :error-id="lateErrorId"
                  @update:model-value="draft.late[person.participant.number] = $event"
                />
              </div>
              <p
                v-if="person.isTooLate"
                :id="lateErrorId"
                role="alert"
                class="mt-2 rounded-md bg-alert p-2.5 text-[0.9375rem]/snug font-bold text-alert-foreground"
              >
                Опоздание должно быть меньше времени аренды.
              </p>
              <div class="flex items-center justify-between gap-1.5 text-sm">
                <span class="text-muted-foreground">Шаг 15 мин</span>
                <Button
                  type="button"
                  variant="link"
                  class="px-0 font-bold"
                  @click="draft.late[person.participant.number] = 0"
                >
                  Всё время
                </Button>
                <Button
                  type="button"
                  variant="link"
                  class="px-0 font-bold"
                  @click="close(person.participant.number)"
                >
                  Готово
                </Button>
              </div>
            </div>
          </li>
        </ul>
      </template>
    </div>

    <p
      v-if="shown && shown.field !== 'late'"
      :id="errorId"
      role="alert"
      class="mt-2.5 flex gap-2 rounded-md border border-alert-foreground/30 bg-alert p-2.5 text-[0.9375rem]/snug font-bold text-alert-foreground"
    >
      <WarningIcon class="size-5 shrink-0" />
      {{ shown.text }}
    </p>
    <Button type="submit" size="lg" class="mt-3 mb-0.75">Рассчитать</Button>
  </form>
</template>
