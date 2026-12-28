import { computed, ref } from 'vue'

export interface Toast {
  id: number
  kind: 'success' | 'error'
  text: string
}

const MAX_SHOWN = 2

const toasts = ref<Toast[]>([])
/** The rest wait for a free place. */
export const shownToasts = computed(() => toasts.value.slice(0, MAX_SHOWN))
let lastId = 0

/** The same text again replaces the earlier one, so that repeated taps don't pile up. */
function add(kind: Toast['kind'], text: string) {
  toasts.value = [
    ...toasts.value.filter((toast) => toast.text !== text),
    { id: ++lastId, kind, text },
  ]
}

export function closeToast(id: number) {
  toasts.value = toasts.value.filter((toast) => toast.id !== id)
}

export const toast = {
  success: (text: string) => add('success', text),
  error: (text: string) => add('error', text),
}
