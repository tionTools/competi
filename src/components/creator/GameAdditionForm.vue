<script setup lang="ts">
import { useField, useForm } from 'vee-validate'
import { computed, ref, watch } from 'vue'
import { canPlay, gameNamesBy } from '@/components/common/gameFormats'
import ParticipantName from '@/components/common/ParticipantName.vue'
import { Button } from '@/components/ui/button'
import { DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { useCreatorStore } from '@/stores/creator'
import type { Competition, Game } from '@/types/shared/competition'
import CheckList from './CheckList.vue'
import PairPicker from './PairPicker.vue'
import ParticipantGames from './ParticipantGames.vue'

const props = defineProps<{ game: Game; competition: Competition }>()
const emit = defineEmits<{ added: [] }>()

const creatorStore = useCreatorStore()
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
const playing = computed(() => gameNamesBy(props.competition.games, (game) => game.sides.flat()))
const isEnough = computed(() => eligible.value.size >= (isPairs.value ? 2 : 1))

const { handleSubmit, isSubmitting } = useForm<{ sides: string[][] }>({
  initialValues: { sides: [] },
})
const { value: sides } = useField<string[][]>('sides')

/** While it is being sent, the server already counts those chosen as playing. */
const canAdd = computed(() => isEnough.value || isSubmitting.value)
const description = computed(() => {
  if (!canAdd.value) {
    return eligible.value.size > 0
      ? 'Для новой пары нужны двое, а свободен только один участник.'
      : 'Все принятые участники уже в этой игре.'
  }
  if (!props.game.isStarted) return 'Игра ещё не началась, поэтому жеребьёвка пройдёт заново.'
  return `${isPairs.value ? 'Новые пары' : 'Новые участники'} сыграют со всеми. Сыгранные матчи сохранятся.`
})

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
</script>

<template>
  <DialogHeader>
    <DialogTitle>Присоединить к игре</DialogTitle>
    <DialogDescription>{{ description }}</DialogDescription>
  </DialogHeader>
  <form v-if="canAdd" class="flex min-h-0 min-w-0 flex-col gap-5" novalidate @submit="add">
    <div class="-mx-4 grid min-h-0 grid-cols-1 overflow-y-auto px-4 pb-1">
      <PairPicker
        v-if="isPairs"
        v-model="sides"
        :participants="[...eligible.values()]"
        :playing="playing"
        :disabled="isSubmitting"
      />
      <CheckList
        v-else
        v-model="singles"
        :options="[...eligible.keys()]"
        all-label="Все участники"
        :disabled="isSubmitting"
      >
        <template #default="{ option }">
          <span class="grid min-w-0 flex-1 gap-0.5 py-1">
            <ParticipantName :participant="eligible.get(option)!" is-in-game class="font-bold" />
            <ParticipantGames v-if="playing.has(option)" :names="playing.get(option) ?? []" />
          </span>
        </template>
      </CheckList>
    </div>
    <div class="grid gap-2">
      <p v-if="hasFailed" role="alert" class="font-bold text-destructive">
        Couldn't add to the game. Check your connection and try again.
      </p>
      <Button type="submit" size="lg" :disabled="isSubmitting || sides.length === 0">
        Присоединить
      </Button>
    </div>
  </form>
</template>
