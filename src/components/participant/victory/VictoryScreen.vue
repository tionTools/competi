<script setup lang="ts">
import { usePreferredReducedMotion } from '@vueuse/core'
import { DialogContent, DialogPortal } from 'reka-ui'
import { ref, useTemplateRef, watch } from 'vue'
import cup from '@/assets/player/cup.svg'
import CloseIcon from '@/components/icons/CloseIcon.vue'
import { Dialog, DialogClose, DialogOverlay, DialogTitle } from '@/components/ui/dialog'
import { playVictoryMusic } from '@/lib/sounds'
import { playVictory } from './show'

defineProps<{
  title: string
  text: string
}>()

const isOpen = defineModel<boolean>('open', { required: true })

watch(
  isOpen,
  (open, _, onCleanup) => {
    if (open) onCleanup(playVictoryMusic())
  },
  { immediate: true },
)

const motion = usePreferredReducedMotion()
const canvas = useTemplateRef('canvas')
const drawing = useTemplateRef('drawing')

/** Only then can it be closed, by the user's decision. The confetti is the last to end. */
const isOver = ref(false)

// The canvas is there only while the dialog is open.
watch(canvas, (element, _, onCleanup) => {
  if (!element || !drawing.value) return
  isOver.value = motion.value === 'reduce'
  if (isOver.value) return
  // The offsets are where the cup arrives, whatever its animation.
  const { offsetLeft, offsetTop, offsetWidth, offsetHeight } = drawing.value
  const center = { x: offsetLeft + offsetWidth / 2, y: offsetTop + offsetHeight / 2 }
  onCleanup(playVictory(element, center, () => (isOver.value = true)))
})
</script>

<template>
  <Dialog v-model:open="isOpen">
    <DialogPortal>
      <DialogOverlay class="duration-500" />
      <DialogContent
        :aria-describedby="undefined"
        class="fixed inset-0 z-50 flex flex-col items-center justify-center overflow-hidden bg-overlay px-5 text-center text-white duration-500 data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:animate-in data-[state=open]:fade-in-0"
        @open-auto-focus.prevent
      >
        <div class="rays absolute top-1/2 left-1/2 -mt-28 size-[160vmax] -translate-1/2" />
        <canvas ref="canvas" class="pointer-events-none absolute inset-0 size-full" />
        <img ref="drawing" :src="cup" alt="" class="cup outline-drawing size-56 object-contain" />
        <DialogTitle
          class="late relative mt-6 heading text-[clamp(2.5rem,13vw,3.5rem)]/none text-primary"
        >
          {{ title }}
        </DialogTitle>
        <p class="late relative mt-3 text-xl/snug font-bold text-balance">{{ text }}</p>
        <Transition
          enter-active-class="transition-opacity duration-500"
          enter-from-class="opacity-0"
        >
          <DialogClose
            v-if="isOver"
            class="absolute top-[max(0.75rem,env(safe-area-inset-top))] right-3 grid size-12 place-items-center rounded-full bg-white/15 outline-offset-2 focus-visible:outline-3 focus-visible:outline-white active:bg-white/30"
          >
            <CloseIcon class="size-7" />
          </DialogClose>
        </Transition>
      </DialogContent>
    </DialogPortal>
  </Dialog>
</template>

<style scoped>
.rays {
  background: repeating-conic-gradient(
    color-mix(in srgb, var(--primary) 24%, transparent) 0 12deg,
    transparent 12deg 30deg
  );
  mask-image: radial-gradient(black, transparent 45%);
}

@media (prefers-reduced-motion: no-preference) {
  .cup {
    animation: rise 3.6s cubic-bezier(0.3, 0.55, 0.35, 1) backwards;
  }

  .late {
    animation: appear 0.6s ease-out 3s backwards;
  }

  .rays {
    animation:
      appear-only 1s ease-out 2.6s backwards,
      turn 60s linear infinite;
  }
}

@keyframes rise {
  from {
    transform: translateY(100vh);
  }
}

@keyframes appear {
  from {
    opacity: 0;
    transform: translateY(0.75rem);
  }
}

@keyframes appear-only {
  from {
    opacity: 0;
  }
}

@keyframes turn {
  to {
    rotate: 1turn;
  }
}
</style>
