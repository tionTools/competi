import { defineStore } from 'pinia'
import { computed, ref } from 'vue'
import { createPushSubscription, findPushSubscription, isPushSupported } from '@/lib/push'
import { useParticipantStore } from './participant'

export const useNotificationStore = defineStore('notifications', () => {
  const participantStore = useParticipantStore()

  /** Null until the server has given it, and for good when it can't send notifications. */
  const key = ref<string | null>(null)
  /** The visitor's choice in this browser is known, so an offer won't flash and disappear. */
  const isChecked = ref(false)
  const isDenied = ref(false)
  const isSaving = ref(false)

  const isEnabled = computed(() => !!participantStore.participation?.hasNotifications)
  const isOffered = computed(() => !!key.value && isChecked.value && !isEnabled.value)

  /** The browser decides: notifications can also be turned off in its settings. */
  async function sync() {
    if (!isPushSupported() || isSaving.value) return
    isDenied.value = Notification.permission === 'denied'
    try {
      key.value ??= await participantStore.getPushKey()
      if (!key.value) return
      const subscription = await findPushSubscription()
      if (isSaving.value) return
      if (subscription && !isEnabled.value) await participantStore.subscribe(subscription)
      if (!subscription && isEnabled.value) await participantStore.unsubscribe()
    } catch {
      // It is checked again when the visitor comes back to the page.
    } finally {
      isChecked.value = true
    }
  }

  async function save(change: () => Promise<void>) {
    if (isSaving.value) return
    isSaving.value = true
    try {
      await change()
    } finally {
      isSaving.value = false
    }
  }

  /** Call it from a tap. Rejects when the browser or the server fails; a refusal by the visitor is no failure. */
  const enable = () =>
    save(async () => {
      const permission = await Notification.requestPermission()
      isDenied.value = permission === 'denied'
      if (permission !== 'granted' || !key.value) return
      await participantStore.subscribe(await createPushSubscription(key.value))
    })

  /** Rejects when the browser or the server fails. */
  const disable = () =>
    save(async () => {
      await (await findPushSubscription())?.unsubscribe()
      await participantStore.unsubscribe()
    })

  return { isOffered, isEnabled, isDenied, isSaving, sync, enable, disable }
})
