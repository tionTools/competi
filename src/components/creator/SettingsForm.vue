<script setup lang="ts">
import { useField, useForm } from 'vee-validate'
import { computed, ref, useId, useTemplateRef } from 'vue'
import { useI18n } from 'vue-i18n'
import { generateName } from '@/sports/generateName'
import FormSections from '@/components/form/FormSections.vue'
import GeneratedTextField from '@/components/form/GeneratedTextField.vue'
import TimeField from '@/components/form/TimeField.vue'
import MinusIcon from '@/components/icons/MinusIcon.vue'
import PlusIcon from '@/components/icons/PlusIcon.vue'
import WarningIcon from '@/components/icons/WarningIcon.vue'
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
import { useCreatorStore } from '@/stores/creator'
import { useLanguageStore } from '@/stores/language'
import type { NewCompetition } from '@/types/shared/competition'
import { SPORT_EMBLEMS } from '@/components/common/sports'
import { UPCOMING_SPORTS } from '@/components/common/upcomingSports'

// The server drops anything over these limits: back/src/sockets/features/creator.ts.
const MAX_NAME_LENGTH = 60
const MAX_TABLES = 6

const props = defineProps<{
  /** Without it the form is for a new competition: it asks for the sport too and takes the whole page. */
  initial?: NewCompetition
  /** Resolves to the reason when the server refuses. */
  save: (settings: NewCompetition) => Promise<string | void>
  submitLabel: string
  failureMessage: string
}>()

const { t } = useI18n()
const creatorStore = useCreatorStore()
const languageStore = useLanguageStore()
const form = useTemplateRef('form')
const gameId = useId()
const failure = ref<string>()

const { handleSubmit, isSubmitting } = useForm<NewCompetition>({
  initialValues: {
    name: props.initial?.name ?? creatorStore.savedName,
    startTime: props.initial?.startTime ?? '',
    tableCount: props.initial?.tableCount ?? 1,
    sport: props.initial?.sport ?? 'table-tennis',
  },
})
const { value: tableCount } = useField<number>('tableCount')
const { value: sport } = useField<NewCompetition['sport']>('sport')

const generate = computed(() => {
  const chosen = sport.value
  const language = languageStore.current
  return (current: string) => generateName(chosen, language, 'competition', current)
})

const saveValues = handleSubmit(async ({ name, startTime, tableCount, sport }) => {
  failure.value = undefined
  try {
    failure.value = (await props.save({ name, startTime, tableCount, sport })) ?? undefined
  } catch {
    failure.value = `${props.failureMessage} Check your connection and try again.`
  }
})

async function submit(event: Event) {
  await saveValues(event)
  await focusFirstInvalid(form.value)
}
</script>

<template>
  <form ref="form" class="flex flex-1 flex-col" novalidate @submit="submit">
    <FormSections :is-page="!initial">
      <template #header><slot name="header" /></template>
      <div v-if="!initial" class="grid gap-2">
        <Label :for="gameId" class="text-[1.0625rem]">{{ t('settings.sport') }}</Label>
        <Select v-model="sport" :disabled="isSubmitting">
          <SelectTrigger
            :id="gameId"
            class="w-full border-[1.5px] bg-card px-4 text-[1.0625rem] shadow-none data-[size=default]:h-14"
          >
            <SelectValue>
              <component :is="SPORT_EMBLEMS[sport]" class="size-6 text-foreground" />
              {{ t(`sports.${sport}`) }}
            </SelectValue>
          </SelectTrigger>
          <SelectContent>
            <SelectItem v-for="(emblem, value) in SPORT_EMBLEMS" :key="value" :value="value">
              <component :is="emblem" class="size-6 text-foreground" />
              {{ t(`sports.${value}`) }}
            </SelectItem>
            <SelectItem v-for="{ id, icon } in UPCOMING_SPORTS" :key="id" :value="id" disabled>
              <component :is="icon" class="size-6" />
              {{ t(`upcomingSports.${id}`) }}
            </SelectItem>
          </SelectContent>
        </Select>
      </div>

      <GeneratedTextField
        name="name"
        :label="t('settings.name')"
        :max-length="MAX_NAME_LENGTH"
        :placeholder="t('settings.namePlaceholder')"
        :generate="generate"
      />

      <div class="grid grid-cols-[repeat(auto-fit,minmax(8.75rem,1fr))] items-end gap-x-4 gap-y-6">
        <div class="grid content-start gap-2">
          <span class="text-[1.0625rem]/none font-bold text-balance">{{
            t(`settings.placeCount.${sport}`)
          }}</span>
          <div class="flex max-w-38 items-center">
            <Button
              type="button"
              variant="outline"
              size="icon"
              class="size-13"
              :disabled="isSubmitting || tableCount <= 1"
              @click="tableCount--"
            >
              <MinusIcon class="size-5" />
            </Button>
            <output class="flex-1 text-center text-2xl font-bold tabular-nums">{{
              tableCount
            }}</output>
            <Button
              type="button"
              variant="outline"
              size="icon"
              class="size-13"
              :disabled="isSubmitting || tableCount >= MAX_TABLES"
              @click="tableCount++"
            >
              <PlusIcon class="size-5" />
            </Button>
          </div>
        </div>

        <TimeField
          name="startTime"
          :label="t('settings.startTime')"
          :description="t('settings.startTimeHint')"
        />
      </div>

      <slot name="more" />

      <template v-if="$slots.warning" #warning><slot name="warning" /></template>
      <template #action>
        <p
          v-if="failure"
          class="flex gap-2 rounded-md border border-alert-foreground/30 bg-alert p-2.5 text-[0.9375rem]/snug font-bold text-alert-foreground"
        >
          <WarningIcon class="size-5 shrink-0" />
          {{ failure }}
        </p>
        <Button type="submit" size="lg" :disabled="isSubmitting">
          {{ submitLabel }}
        </Button>
      </template>
    </FormSections>
  </form>
</template>
