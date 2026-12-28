import { toast } from '@/lib/toasts'
import { useNotificationStore } from '@/stores/notifications'

export function useNotificationSwitch() {
  const notificationStore = useNotificationStore()

  async function enable() {
    try {
      await notificationStore.enable()
    } catch {
      toast.error("Couldn't turn on notifications. Check your connection and try again.")
    }
  }

  async function disable() {
    try {
      await notificationStore.disable()
    } catch {
      toast.error("Couldn't turn off notifications. Check your connection and try again.")
    }
  }

  return { enable, disable }
}
