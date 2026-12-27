<script setup lang="ts">
import { computed, onUnmounted, ref } from 'vue'
import CheckIcon from '@/components/icons/CheckIcon.vue'
import RepeatIcon from '@/components/icons/RepeatIcon.vue'
import WhistleIcon from '@/components/icons/WhistleIcon.vue'
import { previewSound, stopSound, type Sound } from '@/lib/sounds'
import type { Participation } from '@/types/shared/participation'
import { STEPS, countMatches, currentStep, isUnprepared } from './roadmap'
import SoundButton from './SoundButton.vue'
import { participantStatus } from './status'

const props = defineProps<{ participation: Participation }>()

const playing = ref<Sound>()

const position = computed(() =>
  STEPS.findIndex(({ id }) => id === currentStep(props.participation)),
)

const steps = computed(() =>
  STEPS.map((step, index) => {
    const isCurrent = index === position.value
    const isSkipped = step.id === 'preparation' && isUnprepared(props.participation)
    const isDone = index < position.value && !isSkipped
    return {
      ...step,
      isCurrent,
      isDone,
      title: isCurrent ? currentTitle(step.title) : step.title,
      note: noteOf(isCurrent, isSkipped, step.id === 'preparation' && !isDone),
      isFirst: STEPS[index - 1]?.part !== step.part && step.part !== 'end',
      isLast: step.part === 'entry' ? STEPS[index + 1]?.part === 'match' : !STEPS[index + 1],
    }
  }),
)

const matchHeading = computed(() => {
  const step = STEPS[position.value]
  if (step?.part === 'entry') return 'Для каждого матча'
  if (step?.part === 'end') return 'Матчи завершены'
  const { played, total } = countMatches(props.participation)
  return `Матч ${played + 1} из ${total}`
})

/** The table and a dispute are named here too: the path and the card above must say the same. */
function currentTitle(title: string) {
  const { tone, title: status } = participantStatus(props.participation)
  return tone === 'active' || tone === 'alert' ? status : title
}

function noteOf(isCurrent: boolean, isSkipped: boolean, isOptional: boolean) {
  if (isCurrent) return 'Сейчас'
  if (isSkipped) return 'Без подготовки'
  return isOptional ? 'Если будет время' : ''
}

/** The second tap stops it. */
async function listen(sound: Sound) {
  if (playing.value === sound) {
    stopSound()
    return
  }
  stopSound()
  playing.value = sound
  try {
    await previewSound(sound)
  } finally {
    if (playing.value === sound) playing.value = undefined
  }
}

onUnmounted(() => {
  if (playing.value) stopSound()
})
</script>

<template>
  <section class="rounded-xl border bg-card px-3 pt-5 pb-3">
    <h2 class="heading px-1.5 text-[1.625rem]">Путь по турниру</h2>
    <p class="mt-2 mb-4 px-1.5 leading-snug text-pretty text-muted-foreground">
      Нажмите на колокольчик, чтобы послушать сигнал.
    </p>
    <ol>
      <li v-for="step in steps" :key="step.id" :aria-current="step.isCurrent ? 'step' : undefined">
        <p
          v-if="step.id === 'waiting'"
          class="mt-1 flex items-center gap-2 border-t px-2 pt-3.5 pb-2 font-bold"
        >
          <RepeatIcon class="size-5.5 shrink-0" />
          {{ matchHeading }}
        </p>
        <div
          class="relative isolate flex min-h-14 items-center gap-2.5 rounded-md py-1 pr-1 pl-2"
          :class="step.isCurrent && 'bg-accent'"
        >
          <span
            class="absolute left-4.75 -z-1 w-0.5 bg-border"
            :class="[
              step.isFirst ? 'top-1/2' : 'top-0',
              step.isLast ? 'bottom-1/2' : 'bottom-0',
              step.isCurrent && 'bg-foreground/40',
            ]"
          />
          <span class="grid size-6 shrink-0 place-items-center">
            <span
              v-if="step.isDone"
              role="img"
              aria-label="Пройдено"
              class="grid size-6 place-items-center rounded-full bg-done text-white"
            >
              <CheckIcon class="size-4" />
            </span>
            <span
              v-else-if="step.isCurrent"
              class="size-6 rounded-full border-[6px] border-foreground bg-primary"
            />
            <span
              v-else
              class="size-3.75 rounded-full border-2 border-input bg-card"
              :class="step.note === 'Без подготовки' && 'border-dashed'"
            />
          </span>
          <p
            class="min-w-0 flex-1 text-[1.0625rem]/tight wrap-anywhere"
            :class="step.isCurrent ? 'font-bold' : 'text-muted-foreground'"
          >
            {{ step.title }}
            <span v-if="step.note" class="block text-[0.9375rem]/snug">{{ step.note }}</span>
          </p>
          <SoundButton
            v-if="step.sound"
            :label="step.title"
            :is-playing="playing === step.sound"
            @click="listen(step.sound)"
          />
        </div>
      </li>
    </ol>
    <div class="mt-2.5 flex items-center gap-3 rounded-md bg-muted/50 py-2.5 pr-1 pl-2">
      <WhistleIcon class="size-6 shrink-0" />
      <p class="min-w-0 flex-1 text-[1.0625rem]/tight font-bold">
        Личный вызов
        <span class="mt-0.5 block text-base/snug font-normal text-muted-foreground">
          Возможен в любой момент
        </span>
      </p>
      <SoundButton
        label="Личный вызов"
        :is-playing="playing === 'summon'"
        @click="listen('summon')"
      />
    </div>
  </section>
</template>
