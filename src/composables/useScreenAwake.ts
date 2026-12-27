import { useWakeLock } from '@vueuse/core'
import { watch } from 'vue'

/** The screen doesn't turn off by itself while `isNeeded`. */
export function useScreenAwake(isNeeded: () => boolean) {
  const wakeLock = useWakeLock()

  watch(
    isNeeded,
    async (needed) => {
      try {
        await (needed ? wakeLock.request('screen') : wakeLock.release())
      } catch {
        // The phone may refuse, for example when saving the battery.
      }
    },
    { immediate: true },
  )
}
