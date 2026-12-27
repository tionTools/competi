import { useEventListener } from '@vueuse/core'
import { nextTick, ref } from 'vue'

// Shared: only one sheet may be in the document, or all of them would be printed.
const printedId = ref<string>()

/** The sheet stays after printing: iPhones build the preview when `print()` has already returned. */
export function usePrint() {
  async function print(id: string, fileName: string) {
    printedId.value = id
    await nextTick()
    const title = document.title
    useEventListener(window, 'afterprint', () => (document.title = title), { once: true })
    document.title = fileName
    window.print()
  }

  return { printedId, print }
}
