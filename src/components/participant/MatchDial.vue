<script setup lang="ts">
import { usePreferredReducedMotion } from '@vueuse/core'
import { computed, ref, useId, useTemplateRef, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import ChevronIcon from '@/components/icons/ChevronIcon.vue'
import TrophyIcon from '@/components/icons/TrophyIcon.vue'
import { Button } from '@/components/ui/button'

/** A match, or the results after the matches of a game or of all the games. */
export interface DialStep {
  id: string
  summary?: 'game' | 'all'
  /** The colour of its arc; `known` is of a summary. None until the match is over. */
  result?: 'won' | 'lost' | 'draw' | 'known'
  /** The first one of a game that has not started: a pause, also while another game is played. */
  isWaiting?: boolean
}

/**
 * Of the active match: being played, waiting for the participant to enter or correct the score, waiting for the other
 * side to do it, still waiting for a table, or over as the last one.
 */
export type DialState = 'playing' | 'asking' | 'waiting' | 'resting' | 'over'

const STEP_MS = 350
/** For every further match the number has to roll past. */
const EXTRA_STEP_MS = 90
const MAX_MS = 900

/** The ring, in the units of its `viewBox`: as wide as the button. */
const SIZE = 132
const STROKE = 5
const RADIUS = (SIZE - STROKE) / 2
const GAP = 5
/** The thin line around the arc of the match that is shown, and the space between them. */
const OUTLINE = 1.5
const OUTLINE_GAP = 2
const TURN_MS = 12_000

/** The end: a wave goes round the arcs and joins them, then the whole ring grows and is gone. */
const SWELL_MS = 420
const MAX_WAVE_STEP_MS = 220
const MAX_WAVE_MS = 1800

const props = defineProps<{
  steps: DialStep[]
  /** The index of the active step: a tap on the circle returns to it. */
  current: number
  state: DialState
}>()

/** The index of the step that is shown. */
const index = defineModel<number>({ required: true })

const { t } = useI18n()

const countMatches = (steps: DialStep[]) => steps.filter(({ summary }) => !summary).length
/** Only the matches are numbered. Under a summary the number stays that of the match before it. */
const matchCount = computed(() => countMatches(props.steps))
const number = computed(() => countMatches(props.steps.slice(0, index.value + 1)))
const summary = computed(() => props.steps[index.value]?.summary)

/**
 * One reel for each place, the ones last. Its row is how many times that place has turned, not the digit, so that
 * 9 → 10 rolls on instead of back. Row 0 is empty: no leading zeros.
 */
const reels = computed(() => {
  const total = matchCount.value
  const places = String(total).length
  return Array.from({ length: places }, (_, place) => {
    const unit = 10 ** (places - place - 1)
    return {
      rows: Array.from({ length: Math.floor(total / unit) + 1 }, (_, row) => row % 10),
      position: Math.floor(number.value / unit),
    }
  })
})
const emptyPlaces = computed(() => reels.value.filter(({ position }) => position === 0).length)

const duration = ref(STEP_MS)
watch(index, (current, previous) => {
  const extra = Math.abs(current - previous) - 1
  duration.value = Math.min(STEP_MS + extra * EXTRA_STEP_MS, MAX_MS)
})

/** One dash for each match, the ring being `steps.length` long. A round end adds half a stroke on either side. */
const gap = computed(() =>
  Math.min(((GAP + STROKE) * props.steps.length) / (2 * Math.PI * RADIUS), 0.9),
)
const outlineId = useId()

const RESULT_STROKES = {
  won: 'stroke-done',
  lost: 'stroke-destructive',
  draw: 'stroke-muted-foreground',
  known: 'stroke-finale-foreground',
}

/** The same whichever match is shown: the outline tells that. */
const strokes = computed(() =>
  props.steps.map(({ result }, position) => {
    if (position === props.current && props.state !== 'over') return 'stroke-foreground'
    if (result) return RESULT_STROKES[result]
    return 'stroke-border'
  }),
)

/** The ring stands still and takes turns with the words. */
const isAsking = computed(() => props.state === 'asking')
/** No other match can be shown until the score of this one is settled. */
const isLocked = computed(() => isAsking.value || props.state === 'waiting')
watch(
  isLocked,
  (locked) => {
    if (locked) index.value = props.current
  },
  { immediate: true },
)

const motion = usePreferredReducedMotion()
const ring = useTemplateRef('ring')
/** Only fades, so it goes on for those who asked for less motion too. */
const isResting = computed(
  () =>
    (props.state === 'resting' && index.value === props.current) ||
    !!props.steps[index.value]?.isWaiting,
)
const isTurning = computed(
  () =>
    (props.state === 'playing' || props.state === 'waiting') &&
    index.value === props.current &&
    motion.value !== 'reduce',
)
let turning: Animation | undefined

/** Goes on from where the ring is; stopped, it comes back to its place the shorter way. */
watch(
  [isTurning, ring],
  () => {
    if (!ring.value) return
    const angle = (parseFloat(getComputedStyle(ring.value).rotate) || 0) % 360
    turning?.cancel()
    turning = isTurning.value
      ? ring.value.animate(
          { rotate: [`${angle}deg`, `${angle + 360}deg`] },
          { duration: TURN_MS, iterations: Infinity },
        )
      : ring.value.animate(
          { rotate: [`${angle}deg`, angle > 180 ? '360deg' : '0deg'] },
          { duration: duration.value, easing: 'ease-in-out' },
        )
  },
  { flush: 'post' },
)

/** Only the last match itself changes: the ones before it stay as they were. */
const isDone = computed(() => props.state === 'over' && index.value === props.current)

/** Plays when the last match ends and every time the person comes back to it, by the user's decision. */
const isEnding = ref(false)
watch(isDone, (done) => (isEnding.value = done && motion.value !== 'reduce'))

/** The ring has first to turn back to its place. */
const waveStep = computed(() => Math.min(MAX_WAVE_STEP_MS, MAX_WAVE_MS / props.steps.length))
const waveDelay = (arc: number) => `${duration.value + arc * waveStep.value}ms`
const burstDelay = computed(
  () => `${duration.value + props.steps.length * waveStep.value + SWELL_MS}ms`,
)
</script>

<template>
  <div class="flex items-center justify-center gap-8">
    <Button
      type="button"
      variant="outline"
      size="icon"
      class="size-12 rounded-full border-border"
      :disabled="isLocked || index <= 0"
      @click="index--"
    >
      <ChevronIcon class="size-6 rotate-90" />
    </Button>
    <button
      type="button"
      class="relative isolate grid size-33 shrink-0 place-content-center justify-items-center gap-1 rounded-full text-[0.9375rem]/none font-bold outline-offset-3 before:absolute before:inset-2 before:-z-1 before:rounded-full before:transition-colors before:duration-500 before:[transition-delay:inherit] focus-visible:outline-3 focus-visible:outline-ring"
      :class="isDone ? 'before:bg-finale-glow' : 'before:bg-card enabled:active:before:bg-accent'"
      :style="{
        '--roll': `${duration}ms`,
        transitionDelay: isEnding ? burstDelay : undefined,
      }"
      :disabled="index === current"
      @click="index = current"
    >
      <svg
        ref="ring"
        :viewBox="`0 0 ${SIZE} ${SIZE}`"
        fill="none"
        :stroke-width="STROKE"
        class="absolute inset-0 overflow-visible"
        :class="{ 'asking-ring': isAsking }"
      >
        <g :transform="`rotate(-90 ${SIZE / 2} ${SIZE / 2})`">
          <g
            v-if="isEnding"
            class="burst"
            :style="{ '--at': burstDelay }"
            @animationend.self="isEnding = false"
          >
            <circle
              v-for="(stroke, arc) in strokes"
              :key="`joint-${arc}`"
              :cx="SIZE / 2"
              :cy="SIZE / 2"
              :r="RADIUS"
              :pathLength="steps.length"
              :stroke-dasharray="`${gap} ${steps.length - gap}`"
              :stroke-dashoffset="gap / 2 - ((arc + 1) % steps.length)"
              class="joint"
              :class="stroke"
              :style="{ '--at': waveDelay(arc + 1), '--count': steps.length }"
            />
            <circle
              v-for="(stroke, arc) in strokes"
              :key="`arc-${arc}`"
              :cx="SIZE / 2"
              :cy="SIZE / 2"
              :r="RADIUS"
              :pathLength="steps.length"
              :stroke-dasharray="`${1 - gap} ${steps.length}`"
              :stroke-dashoffset="-arc - gap / 2"
              stroke-linecap="round"
              class="arc"
              :class="stroke"
              :style="{ '--at': waveDelay(arc) }"
            />
          </g>
          <Transition
            enter-active-class="transition-opacity duration-300"
            enter-from-class="opacity-0"
            leave-active-class="transition-opacity duration-300"
            leave-to-class="opacity-0"
          >
            <g v-if="!isDone">
              <circle
                v-for="(stroke, arc) in strokes"
                :key="arc"
                :cx="SIZE / 2"
                :cy="SIZE / 2"
                :r="RADIUS"
                :pathLength="steps.length"
                :stroke-dasharray="`${1 - gap} ${steps.length}`"
                :stroke-dashoffset="-arc - gap / 2"
                stroke-linecap="round"
                class="transition-[stroke] duration-(--roll)"
                :class="stroke"
              />
              <g
                v-if="steps.length > 1"
                class="outline-turn transition-transform duration-(--roll) ease-in-out motion-reduce:transition-none"
                :style="{ transform: `rotate(${(index * 360) / steps.length}deg)` }"
              >
                <mask
                  :id="outlineId"
                  maskUnits="userSpaceOnUse"
                  :x="-SIZE"
                  :y="-SIZE"
                  :width="SIZE * 3"
                  :height="SIZE * 3"
                >
                  <circle
                    v-for="{ stroke, width } in [
                      { stroke: 'white', width: STROKE + 2 * (OUTLINE_GAP + OUTLINE) },
                      { stroke: 'black', width: STROKE + 2 * OUTLINE_GAP },
                    ]"
                    :key="stroke"
                    :cx="SIZE / 2"
                    :cy="SIZE / 2"
                    :r="RADIUS"
                    :pathLength="steps.length"
                    :stroke="stroke"
                    :stroke-width="width"
                    :stroke-dasharray="`${1 - gap} ${steps.length}`"
                    :stroke-dashoffset="-gap / 2"
                    stroke-linecap="round"
                  />
                </mask>
                <circle
                  :cx="SIZE / 2"
                  :cy="SIZE / 2"
                  :r="RADIUS"
                  :stroke-width="STROKE * 4"
                  class="stroke-foreground"
                  :mask="`url(#${outlineId})`"
                />
              </g>
              <Transition
                enter-active-class="transition-opacity duration-300"
                enter-from-class="opacity-0"
                leave-active-class="transition-opacity duration-300"
                leave-to-class="opacity-0"
              >
                <g v-if="isResting">
                  <circle
                    :cx="SIZE / 2"
                    :cy="SIZE / 2"
                    :r="RADIUS"
                    :pathLength="steps.length"
                    :stroke-dasharray="`${1 - gap} ${steps.length}`"
                    :stroke-dashoffset="-index - gap / 2"
                    stroke-linecap="round"
                    class="stroke-border opacity-0 animation-delay-(--roll) animate-breathing"
                  />
                </g>
              </Transition>
            </g>
          </Transition>
        </g>
      </svg>
      <span
        class="grid justify-items-center gap-1 transition-opacity duration-(--roll)"
        :class="{ 'opacity-0': summary }"
      >
        <span :class="{ asking: isAsking }">{{ t('matchDial.match') }}</span>
        <span
          :class="{ asking: isAsking }"
          class="flex h-[1em] overflow-clip mask-y-from-88% text-5xl/none tabular-nums *:will-change-transform"
        >
          <span
            v-for="({ rows, position }, place) in reels"
            :key="reels.length - place"
            class="w-[1ch] transition-transform duration-(--roll) ease-in-out motion-reduce:transition-none"
            :style="{ transform: `translate(${emptyPlaces * -0.5}ch, ${-position}em)` }"
          >
            <span v-for="(digit, row) in rows" :key="row" class="block h-[1em] text-center">{{
              row ? digit : ''
            }}</span>
          </span>
        </span>
        <span :class="{ asking: isAsking }">{{ t('matchDial.of', { total: matchCount }) }}</span>
      </span>
      <Transition
        enter-active-class="transition-opacity duration-(--roll)"
        enter-from-class="opacity-0"
        leave-active-class="transition-opacity duration-(--roll)"
        leave-to-class="opacity-0"
      >
        <span
          v-if="summary"
          :key="summary"
          class="absolute inset-0 grid content-center justify-items-center gap-1.5 leading-tight whitespace-pre-line"
        >
          <TrophyIcon class="size-9" />
          {{ t(`matchDial.${summary}`) }}
        </span>
      </Transition>
      <Transition
        enter-active-class="transition-opacity duration-300"
        enter-from-class="opacity-0"
        leave-active-class="transition-opacity duration-300"
        leave-to-class="opacity-0"
      >
        <span v-if="isResting" class="absolute inset-2">
          <span
            class="flex size-full items-center justify-center gap-5 rounded-full bg-card/70 opacity-0 animation-delay-(--roll) *:h-18 *:w-5 *:rounded-full *:bg-foreground animate-breathing"
          >
            <span /><span />
          </span>
        </span>
      </Transition>
    </button>
    <Button
      type="button"
      variant="outline"
      size="icon"
      class="size-12 rounded-full border-border"
      :disabled="isLocked || index >= steps.length - 1"
      @click="index++"
    >
      <ChevronIcon class="size-6 -rotate-90" />
    </Button>
  </div>
</template>

<style scoped>
.outline-turn {
  transform-box: view-box;
  transform-origin: center;
}

/* The words and the ring take turns: while one is seen, the other is gone. The ring first fades to its place in it. */
.asking {
  animation: ask 2.4s ease-in-out 400ms infinite;
}

.asking-ring {
  animation:
    give-way 400ms ease-in-out forwards,
    answer 2.4s ease-in-out 400ms infinite;
}

.arc {
  animation: swell 420ms ease-in-out var(--at);
}

.joint {
  animation: join 420ms ease-in-out var(--at) backwards;
}

.burst {
  transform-box: view-box;
  transform-origin: center;
  animation: burst 600ms ease-out var(--at) forwards;
}

@keyframes ask {
  0%,
  20%,
  100% {
    opacity: 1;
  }
  50%,
  70% {
    opacity: 0.1;
  }
}

@keyframes answer {
  0%,
  20%,
  100% {
    opacity: 0.1;
  }
  50%,
  70% {
    opacity: 1;
  }
}

@keyframes give-way {
  to {
    opacity: 0.1;
  }
}

@keyframes swell {
  50% {
    stroke-width: 10px;
  }
}

@keyframes join {
  from {
    stroke-dasharray: 0 var(--count);
  }
}

@keyframes burst {
  to {
    opacity: 0;
    transform: scale(1.14);
  }
}
</style>
