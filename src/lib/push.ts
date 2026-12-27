const WORKER_URL = '/sw.js'

/** Safari and every browser on an iPhone. Left out by the user's decision: nobody could test them. */
const isAppleBrowser = () => navigator.vendor.startsWith('Apple')

export const isPushSupported = () =>
  'serviceWorker' in navigator &&
  'PushManager' in window &&
  'Notification' in window &&
  !isAppleBrowser()

/** What the visitor has turned on in this browser before. */
export async function findPushSubscription() {
  if (Notification.permission !== 'granted') return null
  const registration = await navigator.serviceWorker.getRegistration()
  return (await registration?.pushManager.getSubscription()) ?? null
}

/** Always a new one: an old one may be dead or made with another key. */
export async function createPushSubscription(key: string) {
  await navigator.serviceWorker.register(WORKER_URL)
  const { pushManager } = await navigator.serviceWorker.ready
  await (await pushManager.getSubscription())?.unsubscribe()
  return pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: key })
}
