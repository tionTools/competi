<script setup lang="ts">
import { refAutoReset } from '@vueuse/core'
import { computed, ref } from 'vue'
import { fullParticipantLabel } from '@/components/common/labels'
import PlayerName from '@/components/common/PlayerName.vue'
import { PLACE_ICONS, PLACE_LABELS, placesLabel } from '@/components/common/sports'
import CheckIcon from '@/components/icons/CheckIcon.vue'
import ClockIcon from '@/components/icons/ClockIcon.vue'
import { Button } from '@/components/ui/button'
import type { Sport } from '@/types/shared/competition'
import CopyIcon from './CopyIcon.vue'
import PeopleIcon from './PeopleIcon.vue'
import { formatAmount, formatDuration, formatRentTime, type Bill } from './bill'

const props = defineProps<{ bill: Bill; sport: Sport }>()

const copied = refAutoReset(false, 3000)
const hasFailed = ref(false)

const places = computed(() => PLACE_LABELS[props.sport])
const allMinutes = computed(() => props.bill.shares.reduce((sum, { minutes }) => sum + minutes, 0))
const personRate = computed(() => (props.bill.total * 60) / allMinutes.value)

const text = computed(() => {
  const { total, rate, tables, shares } = props.bill
  return [
    `Аренда · ${placesLabel(props.sport, tables)}`,
    `Час за ${places.value.atLeastOne} — ${formatAmount(rate)}`,
    `Время по чеку — ${formatRentTime(props.bill)}`,
    '',
    ...shares.map(
      ({ participant, minutes, due }) =>
        `${fullParticipantLabel(participant)} · ${formatDuration(minutes)} — ${formatAmount(due)}`,
    ),
    '',
    `Итого — ${formatAmount(total)}`,
  ].join('\n')
})

// Not `useClipboard`: it says "copied" even when nothing was.
async function copyBill() {
  try {
    await navigator.clipboard.writeText(text.value)
    copied.value = true
    hasFailed.value = false
  } catch {
    copied.value = false
    hasFailed.value = true
  }
}
</script>

<template>
  <div class="flex min-h-0 min-w-0 flex-col">
    <div class="-mx-1.5 min-h-0 flex-1 overflow-y-auto overscroll-contain px-1.5 pt-1 pb-1.5">
      <div class="rounded-lg bg-foreground px-4.5 py-4 text-white max-[23rem]:px-3">
        <p class="flex flex-wrap items-center justify-between gap-1.5 font-bold">
          За аренду
          <span class="heading text-[2.0625rem] wrap-anywhere text-primary">
            {{ formatAmount(bill.total) }}
          </span>
        </p>
        <ul
          class="mt-3 flex flex-wrap gap-x-3.5 gap-y-1 border-t border-dashed border-white/40 pt-3 text-[0.9375rem] *:flex *:items-center *:gap-1.25"
        >
          <li>
            <component :is="PLACE_ICONS[sport]" class="size-4.5 shrink-0" />
            <span class="sr-only">{{ places.many }}</span>
            {{ bill.tables.join(', ') }}
          </li>
          <li>
            <ClockIcon class="size-4.5 shrink-0" />
            <span class="sr-only">Время по чеку</span>
            {{ formatRentTime(bill) }}
          </li>
          <li>
            <PeopleIcon class="size-4.5 shrink-0" />
            <span class="sr-only">Участников</span>
            {{ bill.shares.length }}
          </li>
        </ul>
      </div>

      <ul class="mt-4 divide-y overflow-hidden rounded-md border bg-card">
        <li
          v-for="{ participant, minutes, due } in bill.shares"
          :key="participant.number"
          class="flex items-center justify-between gap-2 px-3 py-2.5 max-[23rem]:px-2"
        >
          <div class="min-w-0">
            <PlayerName :player="participant" has-door />
            <p class="pl-9.75 text-sm text-muted-foreground">{{ formatDuration(minutes) }}</p>
          </div>
          <strong class="text-lg/tight whitespace-nowrap tabular-nums">
            {{ formatAmount(due) }}
          </strong>
        </li>
      </ul>

      <details class="mt-2 text-[0.9375rem]/snug">
        <summary class="min-h-11 cursor-pointer py-3 font-bold">Как посчитали?</summary>
        <div class="grid gap-1.5 text-muted-foreground">
          <p>
            Делим сумму чека ({{ formatAmount(bill.total) }}) на число {{ places.count }} ({{
              bill.tables.length
            }}) и цену часа за {{ places.atLeastOne }} ({{ formatAmount(bill.rate) }}). Получаем
            {{ formatRentTime(bill) }}. Считаем, что все {{ places.many.toLowerCase() }} арендовали
            на одинаковое время. Округляем до минуты.
          </p>
          <p>
            Общее время всех участников — {{ formatDuration(allMinutes) }}. Делим
            {{ formatAmount(bill.total) }} на {{ allMinutes }} мин и умножаем на время каждого. Час
            на человека стоит {{ Number.isInteger(personRate) ? '' : 'примерно '
            }}{{ formatAmount(Math.round(personRate)) }}.
          </p>
          <p>
            Остаток после округления распределяем по одной сотой между участниками с наибольшей
            дробной частью.
          </p>
        </div>
      </details>
    </div>

    <p
      v-if="hasFailed"
      role="alert"
      class="mt-2.5 rounded-md border border-alert-foreground/30 bg-alert p-2.5 text-[0.9375rem]/snug font-bold text-alert-foreground"
    >
      Couldn't copy. Try again.
    </p>
    <p role="status" class="sr-only">{{ copied ? 'Расчёт скопирован' : '' }}</p>
    <Button type="button" size="lg" class="mt-3 mb-0.75 px-2 has-[>svg]:px-2" @click="copyBill">
      <component :is="copied ? CheckIcon : CopyIcon" class="size-5.5" />
      {{ copied ? 'Расчёт скопирован' : 'Скопировать расчёт' }}
    </Button>
  </div>
</template>
