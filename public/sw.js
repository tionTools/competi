const isWatching = async (path) => {
  const pages = await self.clients.matchAll({ type: 'window', includeUncontrolled: true })
  return pages.some(
    (page) => page.visibilityState === 'visible' && new URL(page.url).pathname === path,
  )
}

self.addEventListener('install', () => self.skipWaiting())

// Android draws only the badge's shape, in its own colour: it must stay one colour on transparent.
const show = async ({ title, body, tag, path }) => {
  // The page itself shows the message and plays its sound.
  if (await isWatching(path)) return

  // Not the notification's own `tag`: macOS replaces such a one silently, without a banner.
  for (const shown of await self.registration.getNotifications()) {
    if (shown.data?.tag === tag) shown.close()
  }
  await self.registration.showNotification(title, {
    body,
    icon: '/icons/app-192.png',
    badge: '/icons/badge-96.png',
    lang: 'ru',
    data: { tag, path },
  })
}

self.addEventListener('push', (event) => {
  event.waitUntil(show(event.data.json()))
})

const openPage = async (path) => {
  const pages = await self.clients.matchAll({ type: 'window', includeUncontrolled: true })
  const page = pages.find(({ url }) => new URL(url).pathname === path)
  return page ? page.focus() : self.clients.openWindow(path)
}

// Read by `src/lib/openedNotification.ts`: Android may open the installed app on another page.
const OPENED = 'opened-notification'

const follow = async (path) => {
  const cache = await caches.open(OPENED)
  await cache.put(`/${OPENED}`, new Response(JSON.stringify({ path, at: Date.now() })))
  try {
    await openPage(path)
  } finally {
    new BroadcastChannel(OPENED).postMessage(null)
  }
}

self.addEventListener('notificationclick', (event) => {
  event.notification.close()
  event.waitUntil(follow(event.notification.data.path))
})
