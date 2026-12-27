import { defineStore } from 'pinia'
import { io } from 'socket.io-client'
import { ref, shallowRef } from 'vue'
import type { SocketAuth } from '@/types/shared/events'
import type { AppSocket } from '@/types/socket'

const ACK_TIMEOUT_MS = 5000

export const useSocketStore = defineStore('socket', () => {
  const socket = shallowRef<AppSocket | null>(null)
  /** A connection that was there has dropped; false while connecting for the first time. */
  const isLost = ref(false)

  /** `getAuth` runs on every reconnect. `attach` adds the listeners before the socket connects. */
  function connect(getAuth: () => SocketAuth, attach: (socket: AppSocket) => void) {
    disconnect()
    const created: AppSocket = io(import.meta.env.VITE_WS_URL, {
      autoConnect: false,
      auth: (send) => send(getAuth()),
    })
    created.on('connect', () => {
      isLost.value = false
    })
    created.on('disconnect', () => {
      isLost.value = true
    })
    attach(created)
    socket.value = created
    created.connect()
  }

  function disconnect() {
    socket.value?.disconnect()
    socket.value = null
    isLost.value = false
  }

  /** For `emitWithAck`: rejects when the server doesn't answer in time. */
  function request() {
    if (!socket.value) throw new Error('The socket is not open')
    return socket.value.timeout(ACK_TIMEOUT_MS)
  }

  return { socket, isLost, connect, disconnect, request }
})
