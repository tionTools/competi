<script setup lang="ts">
import { useField, useForm } from 'vee-validate'
import { computed, ref, useId, useTemplateRef, watch } from 'vue'
import { canPlay } from '@/components/common/gameFormats'
import ParticipantName from '@/components/common/ParticipantName.vue'
import { Button } from '@/components/ui/button'
import { focusFirstInvalid } from '@/lib/forms'
import { useCreatorStore } from '@/stores/creator'
import type { Competition, Game } from '@/types/shared/competition'
import CheckList from './CheckList.vue'
import PairPicker from './PairPicker.vue'

const props = defineProps<{ game: Game; competition: Competition }>()
const emit = defineEmits<{ added: [] }>()

const creatorStore = useCreatorStore()
const form = useTemplateRef('form')
const errorId = useId()
const hasFailed = ref(false)

const isPairs = computed(() => props.game.format === '2x2')
const eligible = computed(() => {
  const present = new Set(props.game.sides.flat())
  return new Map(
    props.competition.participants
      .filter((participant) => canPlay(participant) && !present.has(participant.number))
      .map((participant) => [participant.number, participant]),
  )
})
const isEnough = computed(() => eligible.value.size >= (isPairs.value ? 2 : 1))

const { handleSubmit, isSubmitting, submitCount } = useForm<{ sides: string[][] }>({
  initialValues: { sides: [] },
})
const { value: sides, errorMessage } = useField<string[][]>(
  'sides',
  (chosen) =>
    chosen.length > 0 ||
    (isPairs.value ? 'Соберите хотя бы одну пару' : 'Выберите хотя бы одного участника'),
)
const error = computed(() => (submitCount.value > 0 ? errorMessage.value : undefined))

const singles = computed({
  get: () => sides.value.flat(),
  set: (numbers) => (sides.value = numbers.map((number) => [number])),
})

watch(eligible, (numbers) => {
  const kept = sides.value.filter((side) => side.every((number) => numbers.has(number)))
  if (kept.length < sides.value.length) sides.value = kept
})

const add = handleSubmit(async ({ sides }) => {
  hasFailed.value = false
  try {
    await creatorStore.addSides({ game: props.game.id, sides })
    emit('added')
  } catch {
    hasFailed.value = true
  }
})

async function submit(event: Event) {
  await add(event)
  await focusFirstInvalid(form.value)
}
</script>

<template>
  <p v-if="!isEnough && !isSubmitting" class="text-muted-foreground">
    {{
      eligible.size > 0
        ? 'Для новой пары нужны двое, а свободен только один участник.'
        : 'Все подтверждённые участники уже в этой игре.'
    }}
  </p>
  <form v-else ref="form" class="flex min-h-0 min-w-0 flex-col gap-6" novalidate @submit="submit">
    <div class="-mx-6 grid min-h-0 grid-cols-1 overflow-y-auto px-6 pb-1">
      <PairPicker
        v-if="isPairs"
        v-model="sides"
        :participants="[...eligible.values()]"
        :disabled="isSubmitting"
        :error-id="error && errorId"
      />
      <CheckList
        v-else
        v-model="singles"
        :options="[...eligible.keys()]"
        all-label="Все участники"
        :disabled="isSubmitting"
        :error-id="error && errorId"
      >
        <template #default="{ option }">
          <ParticipantName :participant="eligible.get(option)!" size="sm" class="flex-1" />
        </template>
      </CheckList>
    </div>
    <div class="grid gap-2">
      <p v-if="error" :id="errorId" role="alert" class="text-sm text-destructive">{{ error }}</p>
      <p v-if="hasFailed" role="alert" class="text-sm text-destructive">
        Couldn't add to the game. Check your connection and try again.
      </p>
      <Button type="submit" size="lg" :disabled="isSubmitting">Присоединить</Button>
    </div>
  </form>
</template>
