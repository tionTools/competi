<script setup lang="ts">
import { useDocumentVisibility } from '@vueuse/core'
import { computed, onUnmounted, ref, watch } from 'vue'
import type { Toast } from '@/lib/toasts'
import ErrorIcon from '@/components/icons/ErrorIcon.vue'
import SuccessIcon from '@/components/icons/SuccessIcon.vue'

defineProps<Pick<Toast, 'kind' | 'text'>>()
const emit = defineEmits<{ close: [] }>()

const DURATION = 4000
const SWIPE_DISTANCE = 45
/** A quick flick closes it sooner: pixels per millisecond, after a few pixels that a tap may make. */
const FLICK_SPEED = 0.4
const MIN_FLICK_DISTANCE = 12
const LEAVE_DISTANCE = 240

const visibility = useDocumentVisibility()
const drag = ref<{ pointerId: number; x: number; y: number; startedAt: number }>()
const shift = ref({ x: 0, y: 0 })
const leave = ref<Record<string, string>>({})

const isPaused = computed(() => !!drag.value || visibility.value === 'hidden')
let remaining = DURATION
let startedAt = 0
let timer: number | undefined

watch(
  isPaused,
  (paused) => {
    if (!paused) {
      startedAt = performance.now()
      timer = window.setTimeout(() => emit('close'), remaining)
    } else if (timer !== undefined) {
      clearTimeout(timer)
      timer = undefined
      remaining -= performance.now() - startedAt
    }
  },
  { immediate: true },
)
onUnmounted(() => clearTimeout(timer))

/** Stopped here: a dialog under the toast would take it for a tap outside and close. */
function start(event: PointerEvent) {
  event.stopPropagation()
  if (drag.value || !(event.currentTarget instanceof HTMLElement)) return
  event.currentTarget.setPointerCapture(event.pointerId)
  drag.value = {
    pointerId: event.pointerId,
    x: event.clientX,
    y: event.clientY,
    startedAt: performance.now(),
  }
}

function move(event: PointerEvent) {
  if (event.pointerId !== drag.value?.pointerId) return
  shift.value = { x: event.clientX - drag.value.x, y: event.clientY - drag.value.y }
}

function end(event: PointerEvent) {
  if (event.pointerId !== drag.value?.pointerId) return
  const { x, y } = shift.value
  const distance = Math.hypot(x, y)
  const speed = distance / (performance.now() - drag.value.startedAt)
  drag.value = undefined

  if (distance >= SWIPE_DISTANCE || (distance >= MIN_FLICK_DISTANCE && speed >= FLICK_SPEED)) {
    leave.value = {
      '--toast-leave-x': `${(x / distance) * LEAVE_DISTANCE}px`,
      '--toast-leave-y': `${(y / distance) * LEAVE_DISTANCE}px`,
    }
    emit('close')
  } else {
    shift.value = { x: 0, y: 0 }
  }
}

function cancel() {
  drag.value = undefined
  shift.value = { x: 0, y: 0 }
}
</script>

<template>
  <div
    data-slot="toast"
    :data-kind="kind"
    class="pointer-events-auto flex min-h-15 touch-none items-center gap-3 rounded-2xl border-2 border-foreground px-4 py-3 shadow-raised select-none"
    :class="kind === 'success' ? 'bg-celebration' : 'bg-alert'"
    :style="{
      ...leave,
      transform: shift.x || shift.y ? `translate(${shift.x}px, ${shift.y}px)` : undefined,
    }"
    @pointerdown="start"
    @pointermove="move"
    @pointerup="end"
    @pointercancel="cancel"
  >
    <SuccessIcon v-if="kind === 'success'" class="size-8 shrink-0" />
    <ErrorIcon v-else class="size-8 shrink-0" />
    <p class="min-w-0 text-[1.0625rem]/snug font-bold wrap-anywhere">{{ text }}</p>
  </div>
</template>
