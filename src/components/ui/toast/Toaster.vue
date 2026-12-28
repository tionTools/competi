<script setup lang="ts">
import { closeToast, shownToasts } from '@/lib/toasts'
import ToastItem from './ToastItem.vue'

/** Out of the flow it would jump to the top of the list, so it is held where it was. */
function holdPlace(element: Element) {
  if (element instanceof HTMLElement) element.style.top = `${element.offsetTop}px`
}
</script>

<template>
  <section
    data-slot="toaster"
    aria-label="Сообщения"
    aria-live="polite"
    class="pointer-events-none fixed inset-x-4 top-[max(1rem,env(safe-area-inset-top))] z-60 mx-auto max-w-md"
  >
    <TransitionGroup name="toast" tag="div" class="grid gap-3" @before-leave="holdPlace">
      <ToastItem
        v-for="toast in shownToasts"
        :key="toast.id"
        :kind="toast.kind"
        :text="toast.text"
        @close="closeToast(toast.id)"
      />
    </TransitionGroup>
  </section>
</template>

<style scoped>
.toast-enter-active {
  transition:
    translate 180ms ease-out,
    opacity 180ms ease-out;
}

.toast-leave-active {
  position: absolute;
  inset-inline: 0;
  pointer-events: none;
  transition:
    translate 140ms ease-in,
    opacity 140ms ease-in;
}

.toast-move {
  transition: transform 180ms ease-out;
}

.toast-enter-from {
  opacity: 0;
  translate: 0 -100%;
}

.toast-leave-to {
  opacity: 0;
  translate: var(--toast-leave-x, 0) var(--toast-leave-y, -100%);
}

@media (prefers-reduced-motion: reduce) {
  .toast-enter-active,
  .toast-leave-active,
  .toast-move {
    transition: none;
  }
}
</style>
