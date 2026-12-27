<script setup lang="ts">
import { Minus, Plus } from '@lucide/vue'
import { useField, useForm } from 'vee-validate'
import { computed, ref, useId, useTemplateRef } from 'vue'
import { generateName } from '@/sports/generateName'
import GeneratedTextField from '@/components/form/GeneratedTextField.vue'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { focusFirstInvalid } from '@/lib/forms'
import type { NewCompetition } from '@/types/shared/competition'
import { SPORT_ICONS, SPORT_LABELS, PLACE_LABELS } from '@/components/common/sports'
import { UPCOMING_SPORTS } from '@/components/common/upcomingSports'

// The server drops anything over these limits: back/src/sockets/features/creator.ts.
const MAX_NAME_LENGTH = 60
const MAX_TABLES = 6

const props = defineProps<{
  /** Without it the form is for a new competition: it asks for the sport too. */
  initial?: NewCompetition
  save: (settings: NewCompetition) => Promise<void>
  submitLabel: string
  failureMessage: string
}>()

const form = useTemplateRef('form')
const tablesLabelId = useId()
const gameId = useId()
const hasFailed = ref(false)

const { handleSubmit, isSubmitting } = useForm<NewCompetition>({
  initialValues: {
    name: props.initial?.name ?? '',
    tableCount: props.initial?.tableCount ?? 1,
    sport: props.initial?.sport ?? 'table-tennis',
  },
})
const { value: tableCount } = useField<number>('tableCount')
const { value: sport } = useField<NewCompetition['sport']>('sport')

const generate = computed(() => {
  const chosen = sport.value
  return (current: string) => generateName(chosen, 'competition', current)
})

const saveValues = handleSubmit(async ({ name, tableCount, sport }) => {
  hasFailed.value = false
  try {
    await props.save({ name, tableCount, sport })
  } catch {
    hasFailed.value = true
  }
})

async function submit(event: Event) {
  await saveValues(event)
  await focusFirstInvalid(form.value)
}
</script>

<template>
  <form ref="form" class="grid gap-8" novalidate @submit="submit">
    <div v-if="!initial" class="grid gap-2">
      <Label :for="gameId">Тип игры</Label>
      <Select v-model="sport" :disabled="isSubmitting">
        <SelectTrigger :id="gameId" class="w-full">
          <SelectValue>
            <component :is="SPORT_ICONS[sport]" />
            {{ SPORT_LABELS[sport] }}
          </SelectValue>
        </SelectTrigger>
        <SelectContent>
          <SelectItem v-for="(label, value) in SPORT_LABELS" :key="value" :value="value">
            <component :is="SPORT_ICONS[value]" />
            {{ label }}
          </SelectItem>
          <SelectItem
            v-for="{ label, icon } in UPCOMING_SPORTS"
            :key="label"
            :value="label"
            disabled
          >
            <component :is="icon" />
            {{ label }}
          </SelectItem>
        </SelectContent>
      </Select>
    </div>

    <GeneratedTextField
      name="name"
      label="Название"
      :max-length="MAX_NAME_LENGTH"
      :autofill="!initial"
      :generate="generate"
      generate-label="Придумать название"
    />

    <div role="group" :aria-labelledby="tablesLabelId" class="grid gap-2">
      <span :id="tablesLabelId" class="text-sm leading-none font-medium"
        >Количество {{ PLACE_LABELS[sport].count }}</span
      >
      <div class="flex items-center gap-2">
        <Button
          type="button"
          variant="outline"
          size="icon"
          :aria-label="`Меньше ${PLACE_LABELS[sport].count}`"
          :disabled="isSubmitting || tableCount <= 1"
          @click="tableCount--"
        >
          <Minus />
        </Button>
        <output class="w-12 text-center text-xl font-semibold tabular-nums">{{
          tableCount
        }}</output>
        <Button
          type="button"
          variant="outline"
          size="icon"
          :aria-label="`Больше ${PLACE_LABELS[sport].count}`"
          :disabled="isSubmitting || tableCount >= MAX_TABLES"
          @click="tableCount++"
        >
          <Plus />
        </Button>
      </div>
    </div>

    <slot />

    <div class="grid gap-2">
      <p v-if="hasFailed" role="alert" class="text-sm text-destructive">
        {{ failureMessage }} Check your connection and try again.
      </p>
      <Button type="submit" size="lg" :disabled="isSubmitting">
        {{ submitLabel }}
      </Button>
    </div>
  </form>
</template>
