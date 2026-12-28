/** The same names are in `public/sw.js`, which can't import them. */
const CACHE = 'opened-notification'
const CHANNEL = 'opened-notification'
const ENTRY = '/opened-notification'
const LIFETIME_MS = 30_000

/** The page a just tapped notification leads to, once. */
async function takePath() {
  if (!('caches' in window)) return null
  const cache = await caches.open(CACHE)
  const saved = await cache.match(ENTRY)
  if (!saved) return null
  await cache.delete(ENTRY)
  const { path, at }: { path: string; at: number } = await saved.json()
  return Date.now() - at < LIFETIME_MS ? path : null
}

/**
 * Android may open the installed app on its start page, or leave it where it was, whatever address the
 * worker asks for: then the app goes there itself. Resolves when the first page is known.
 */
export async function followNotifications(open: (path: string) => unknown) {
  const follow = async () => {
    const path = await takePath().catch(() => null)
    if (path && path !== location.pathname) await open(path)
  }

  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible') void follow()
  })
  new BroadcastChannel(CHANNEL).addEventListener('message', () => void follow())
  await follow()
}
