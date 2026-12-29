import { shallowRef } from 'vue'

/** Not in TypeScript's DOM types: only Chromium browsers have it. */
interface InstallPromptEvent extends Event {
  prompt: () => Promise<unknown>
}

const installPrompt = shallowRef<InstallPromptEvent | null>(null)

/** Called before the app is mounted: the browser offers it once, at any moment after loading. */
export function listenForInstallPrompt() {
  window.addEventListener('beforeinstallprompt', (event) => {
    event.preventDefault()
    installPrompt.value = event as InstallPromptEvent
  })
  window.addEventListener('appinstalled', () => (installPrompt.value = null))
}

/** False where the browser can't install it by a button (iPhones) and where it is installed already. */
export const canInstall = () => installPrompt.value !== null

/** Opened from its icon, without the browser's bars. */
export const isInstalledApp = () => matchMedia('(display-mode: standalone)').matches

export async function install() {
  const event = installPrompt.value
  // The browser lets each one be used once and sends another if it may be offered again.
  installPrompt.value = null
  await event?.prompt()
}
