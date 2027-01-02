<script setup lang="ts">
import { usePreferredReducedMotion } from '@vueuse/core'
import { onBeforeUnmount, onMounted, onUpdated, useTemplateRef, watch } from 'vue'

/** Without scrolling for this long, the cards have stopped. Safari before 26.2 has no `scrollend`. */
const SETTLE_MS = 120
/** How much of a card fades out above where it is cut off, in px. */
const FADE = 64

const props = defineProps<{
  /** How many cards there are in the slot. */
  count: number
  /** Whatever is below stays right under the card that is shown, instead of under the highest one. */
  isFitted?: boolean
  /** The cards can't be swiped. */
  isLocked?: boolean
}>()
/** The cards themselves, with no element around them; each `w-full shrink-0 snap-center`. */
defineSlots<{ default: () => unknown }>()

/** The index of the card that is shown: follows the finger, and scrolls to it when changed from outside. */
const index = defineModel<number>({ required: true })

const motion = usePreferredReducedMotion()
const frame = useTemplateRef('frame')
const track = useTemplateRef('track')

/** Where a change from outside is scrolling to: the cards passed on the way are not reported. */
let target: number | undefined
/** The last index reported by a swipe: there is nothing to scroll to. */
let swiped: number | undefined
let isHeld = false
let settling: ReturnType<typeof setTimeout> | undefined

const scrollBehavior = () => (motion.value === 'reduce' ? 'instant' : 'smooth')

const slides = () => Array.from(track.value?.children ?? []) as HTMLElement[]

function offsetOf(slide: HTMLElement) {
  return slide.offsetLeft - (track.value!.clientWidth - slide.offsetWidth) / 2
}

function scrollToCard(value: number, behavior: ScrollBehavior) {
  const slide = slides()[value]
  if (!slide) return
  track.value?.scrollTo({ left: offsetOf(slide), behavior })
}

function reportNearest() {
  const { scrollLeft } = track.value!
  const distances = slides().map((slide) => Math.abs(offsetOf(slide) - scrollLeft))
  const nearest = distances.indexOf(Math.min(...distances))
  if (nearest < 0 || nearest === index.value) return
  swiped = nearest
  index.value = nearest
}

function waitToSettle() {
  clearTimeout(settling)
  settling = setTimeout(settle, SETTLE_MS)
}

/**
 * The card most of which is seen takes the middle. The browser's own snapping is not enough: with fingers resting on
 * a trackpad it leaves two halves on the screen.
 */
function settle() {
  if (isHeld || !track.value) return
  target = undefined
  reportNearest()
  const slide = slides()[index.value]
  if (slide && Math.abs(offsetOf(slide) - track.value.scrollLeft) > 1) {
    scrollToCard(index.value, scrollBehavior())
  }
}

/** The less is cut off, the shorter the fade, so that it is gone by the time the card is in the middle. */
function fadeBelow(card: HTMLElement, height: number) {
  const hidden = card.offsetHeight - height
  card.style.maskImage =
    hidden > 1
      ? `linear-gradient(black ${height - Math.min(FADE, hidden)}px, transparent ${height}px)`
      : ''
}

/** Between two cards the height is between theirs, as far as the swipe has gone. */
function fit() {
  if (!frame.value || !track.value) return
  if (!props.isFitted) {
    frame.value.style.height = ''
    for (const slide of slides()) slide.style.maskImage = ''
    return
  }
  const cards = slides()
  const { scrollLeft } = track.value
  const next = cards.findIndex((card) => offsetOf(card) > scrollLeft)
  const after = cards[next] ?? cards.at(-1)
  const before = cards[next - 1] ?? after
  if (!before || !after) return
  const way = offsetOf(after) - offsetOf(before)
  const passed = way > 0 ? (scrollLeft - offsetOf(before)) / way : 0
  const height = before.offsetHeight + (after.offsetHeight - before.offsetHeight) * passed
  frame.value.style.height = `${height + parseFloat(getComputedStyle(track.value).paddingBottom)}px`
  for (const card of cards) fadeBelow(card, height)
}

const resizes = new ResizeObserver(fit)
function observeSlides() {
  resizes.disconnect()
  for (const slide of slides()) resizes.observe(slide)
}

function onScroll() {
  fit()
  if (target === undefined) reportNearest()
  waitToSettle()
}

/** The person takes over a scroll that is still going. */
function onGrab() {
  isHeld = true
  target = undefined
}

function onRelease(event: TouchEvent) {
  isHeld = event.touches.length > 0
  waitToSettle()
}

function onWheel() {
  target = undefined
}

watch(index, (value) => {
  const isSwiped = value === swiped
  swiped = undefined
  if (isSwiped) return
  target = value
  scrollToCard(value, scrollBehavior())
  waitToSettle()
})

watch(
  () => props.count,
  () => scrollToCard(index.value, 'instant'),
  { flush: 'post' },
)

watch(() => props.isFitted, fit)

onMounted(() => {
  scrollToCard(index.value, 'instant')
  fit()
  observeSlides()
})
// A card can be replaced by another one in the same place.
onUpdated(observeSlides)
onBeforeUnmount(() => {
  clearTimeout(settling)
  resizes.disconnect()
})
</script>

<template>
  <!-- The height is set here, not on the track: resizing what is being scrolled could break the swipe. -->
  <div ref="frame" class="min-w-0 overflow-y-clip">
    <div
      ref="track"
      class="[--edge:1.25rem] mask-x-from-[calc(100%-var(--edge))] mask-x-to-100% relative -mx-(--edge) flex snap-x snap-mandatory items-start gap-2 overscroll-x-contain px-(--edge) pb-1 scrollbar-none max-[360px]:[--edge:1rem] [&::-webkit-scrollbar]:hidden"
      :class="isLocked ? 'overflow-x-hidden' : 'overflow-x-auto'"
      @scroll.passive="onScroll"
      @touchstart.passive="onGrab"
      @touchend.passive="onRelease"
      @touchcancel.passive="onRelease"
      @wheel.passive="onWheel"
    >
      <slot />
    </div>
  </div>
</template>
