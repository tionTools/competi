<script setup lang="ts">
import { computed, ref } from 'vue'
import ParticipantName from '@/components/common/ParticipantName.vue'
import CheckIcon from '@/components/icons/CheckIcon.vue'
import CloseIcon from '@/components/icons/CloseIcon.vue'
import { Button } from '@/components/ui/button'
import type { Participant } from '@/types/shared/competition'
import ParticipantGames from './ParticipantGames.vue'

const props = defineProps<{
  participants: Participant[]
  /** The names of the games each one is in, to show them to those without a pair. */
  playing?: Map<string, string[]>
  disabled?: boolean
  /** The id of the error's element while there is an error. */
  errorId?: string
}>()

const pairs = defineModel<string[][]>({ required: true })

const chosen = ref<string>()

const byNumber = computed(() => new Map(props.participants.map((p) => [p.number, p])))
const members = (pair: string[]) => pair.flatMap((number) => byNumber.value.get(number) ?? [])
const remaining = computed(() => {
  const paired = new Set(pairs.value.flat())
  return props.participants.filter(({ number }) => !paired.has(number))
})
const first = computed(() => remaining.value.find(({ number }) => number === chosen.value))

function choose(number: string) {
  if (first.value && first.value.number !== number) {
    pairs.value = [...pairs.value, [first.value.number, number]]
    chosen.value = undefined
  } else {
    chosen.value = first.value ? undefined : number
  }
}

function split(index: number) {
  pairs.value = pairs.value.filter((_, other) => other !== index)
}
</script>

<template>
  <div class="grid grid-cols-1 gap-4">
    <div v-if="remaining.length > 0" class="grid grid-cols-1">
      <p class="sticky top-0 z-1 bg-card pb-2 font-bold" aria-live="polite">
        {{ first ? `Выберите напарника для № ${first.number}` : 'Выберите двоих для пары' }}
      </p>
      <div class="divide-y overflow-hidden rounded-md border">
        <button
          v-for="participant in remaining"
          :key="participant.number"
          type="button"
          class="group flex min-h-13 w-full items-center gap-2.5 px-3 py-1 text-left -outline-offset-3 focus-visible:outline-3 focus-visible:outline-ring disabled:opacity-50 aria-pressed:bg-warning"
          :disabled="disabled"
          :aria-pressed="participant.number === first?.number"
          :aria-invalid="!!errorId"
          :aria-describedby="errorId"
          @click="choose(participant.number)"
        >
          <span
            class="grid size-5.75 shrink-0 place-items-center rounded-[0.375rem] border border-input bg-card group-aria-pressed:border-foreground group-aria-pressed:bg-primary"
          >
            <CheckIcon v-if="participant.number === first?.number" class="size-4" />
          </span>
          <span class="grid min-w-0 flex-1 gap-0.5 py-1">
            <ParticipantName :participant="participant" is-in-game class="font-bold" />
            <ParticipantGames
              v-if="playing?.has(participant.number)"
              :names="playing.get(participant.number) ?? []"
            />
          </span>
        </button>
      </div>
    </div>

    <div v-if="pairs.length > 0" class="grid grid-cols-1 gap-2.5">
      <p v-if="remaining.length > 0" class="font-bold text-muted-foreground">Готовые пары</p>
      <ol class="grid gap-2.5">
        <li
          v-for="(pair, index) in pairs"
          :key="pair.join()"
          class="flex items-center gap-2.5 rounded-lg bg-celebration py-2.5 pr-1 pl-3"
        >
          <span class="min-w-3 text-center font-bold tabular-nums">{{ index + 1 }}</span>
          <span class="grid min-w-0 flex-1 gap-1.5">
            <ParticipantName
              v-for="participant in members(pair)"
              :key="participant.number"
              :participant="participant"
              is-in-game
              class="font-bold"
            />
          </span>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            :disabled="disabled"
            :aria-label="`Разделить пару ${index + 1}`"
            @click="split(index)"
          >
            <CloseIcon class="size-6" />
          </Button>
        </li>
      </ol>
    </div>
  </div>
</template>
