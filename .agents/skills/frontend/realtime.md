# Realtime: the socket and feature stores

Paths are under `src`.

- **One socket for the app**, owned by `stores/socket.ts`. Never call `io()` anywhere else. Its URL
  is `VITE_WS_URL`.
- Event and payload types come from the server: `types/shared/` is a copy, never edit it (root
  `AGENTS.md`). The frontend's own types are next to it, in `types/`.
- Each feature has its own store in `stores/` that attaches its listeners to that socket and keeps
  its state on disconnect, so a phone that slept doesn't lose a half-filled form: the server sends the
  fresh state after every connect, and `CreatorLayout` and `PublicLayout` show that the connection is lost. Events sent before a listener is attached are lost, so the store
  passes them to `connect` in `stores/socket.ts`, which attaches them first: don't mount its component behind `v-if="connected"`.
- In a page or layout, connect in `setup`, not `onMounted`: children's `onMounted` runs before the parent's.
- The socket can be `null`: emit through `socketStore.socket?.emit(...)`. An `emitWithAck`
  goes through `socketStore.request()`, which has a timeout: a silent server must not leave it waiting.
- What the visitor turned on must survive a reconnect: keep it and tell the server again on
  `connect`.
- System notifications work without the page: `public/sw.js` (plain JS, not bundled) shows them, `lib/push.ts` subscribes. The
  worker must stay at the site's root, or it won't cover `/join/…`.
- Validate payloads that originate from other users, even though they pass through the server.
