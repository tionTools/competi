import { useTimeoutFn } from '@vueuse/core'
import { defineStore } from 'pinia'
import { io } from 'socket.io-client'
import { ref, shallowRef } from 'vue'
import type { SocketAuth } from '@/types/shared/events'
import type { AppSocket } from '@/types/socket'

const ACK_TIMEOUT_MS = 5000
/** A shorter break mends itself before anyone needs to know. */
const LOSS_DELAY_MS = 5000

export const useSocketStore = defineStore('socket', () => {
  const socket = shallowRef<AppSocket | null>(null)
  const isConnected = ref(false)
  /** There has been no connection for a while, whether it broke or was never made. */
  const isLost = ref(false)
  const lossTimer = useTimeoutFn(() => (isLost.value = true), LOSS_DELAY_MS, { immediate: false })

  function clearLoss() {
    lossTimer.stop()
    isLost.value = false
  }

  /** `getAuth` runs on every reconnect. `attach` adds the listeners before the socket connects. */
  function connect(getAuth: () => SocketAuth, attach: (socket: AppSocket) => void) {
    disconnect()
    const created: AppSocket = io(import.meta.env.VITE_WS_URL, {
      autoConnect: false,
      auth: (send) => send(getAuth()),
    })
    created.on('connect', () => {
      isConnected.value = true
      clearLoss()
    })
    created.on('disconnect', () => {
      isConnected.value = false
      lossTimer.start()
    })
    attach(created)
    socket.value = created
    lossTimer.start()
    created.connect()
  }

  function disconnect() {
    socket.value?.disconnect()
    socket.value = null
    isConnected.value = false
    clearLoss()
  }

  /** For `emitWithAck`: rejects when the server doesn't answer in time. */
  function request() {
    if (!socket.value) throw new Error('The socket is not open')
    return socket.value.timeout(ACK_TIMEOUT_MS)
  }

  return { socket, isConnected, isLost, connect, disconnect, request }
})
