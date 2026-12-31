import { StorageSerializers, until, useDocumentVisibility, useLocalStorage } from '@vueuse/core'
import { defineStore } from 'pinia'
import { computed, ref, shallowRef, watch } from 'vue'
import { useSocketStore } from './socket'
import type { Ending } from '@/types/participant'
import type { MatchResult } from '@/types/shared/competition'
import type { JoinError, ParticipantCredentials, Participation } from '@/types/shared/participation'

export const useParticipantStore = defineStore('participant', () => {
  const socketStore = useSocketStore()

  const credentials = useLocalStorage<ParticipantCredentials | null>('participant', null, {
    serializer: StorageSerializers.object,
  })
  /** The participant's last name: the next competition starts with it. */
  const savedName = useLocalStorage('participant-name', '')
  const participation = ref<Participation | null>(null)
  const summons = computed(() => participation.value?.summons ?? null)
  const ending = shallowRef<{ reason: Ending; competition?: string } | null>(null)
  const isRestoring = computed(() => !!credentials.value && !participation.value)

  const visibility = useDocumentVisibility()
  watch(visibility, sendVisibility)

  function sendVisibility() {
    if (!socketStore.socket?.connected) return
    socketStore.socket.emit('participant:visibility', visibility.value === 'visible')
  }

  function end(reason: Ending) {
    ending.value = { reason, competition: credentials.value?.competition }
    credentials.value = null
    participation.value = null
  }

  function dismissSummons() {
    if (!participation.value?.summons) return
    socketStore.socket?.emit('participant:dismiss-summons', participation.value.summons.sentAt)
    participation.value = { ...participation.value, summons: null }
  }

  function open() {
    ending.value = null
    socketStore.connect(
      () => (credentials.value ? { participant: credentials.value } : {}),
      (socket) => {
        socket.on('connect', sendVisibility)
        socket.on('participant:participation', (received) => {
          participation.value = received
        })
        socket.on('participant:removed', () => end('removed'))
        socket.on('participant:left', () => end('left'))
        socket.on('participant:finished', () => end('finished'))
      },
    )
  }

  function close() {
    socketStore.disconnect()
    participation.value = null
  }

  /** Null when there is no such competition. Asks again until the server answers; rejects once the connection is closed for good. */
  async function find(competition: string) {
    const socket = socketStore.socket
    while (socketStore.socket === socket) {
      try {
        return await socketStore.request().emitWithAck('participant:find', competition)
      } catch {
        await until(() => socketStore.isConnected || socketStore.socket !== socket).toBe(true)
      }
    }
    throw new Error('The connection was closed')
  }

  /** Resolves to the reason of a refusal. Rejects when the server doesn't answer in time. */
  async function join(competition: string, name: string): Promise<JoinError | null> {
    const result = await socketStore
      .request()
      .emitWithAck('participant:join', { competition, name })
    if ('error' in result) return result.error

    credentials.value = result.credentials
    participation.value = result.participation
    savedName.value = name
    return null
  }

  /** Rejects when the server doesn't answer in time. */
  async function rename(name: string) {
    await socketStore.request().emitWithAck('participant:rename', name)
    savedName.value = name
  }

  /** The own side comes first in the score. Rejects when the server doesn't answer in time. */
  async function reportScore(result: MatchResult) {
    await socketStore.request().emitWithAck('participant:report-score', result)
  }

  /** Null when the server can't send notifications. Rejects when it doesn't answer in time. */
  function getPushKey() {
    return socketStore.request().emitWithAck('push:key')
  }

  /** Rejects when the server doesn't answer in time. */
  async function subscribe(subscription: PushSubscription) {
    const { endpoint, keys } = subscription.toJSON()
    if (!endpoint || !keys?.p256dh || !keys.auth) throw new Error('The subscription has no keys')
    await socketStore.request().emitWithAck('participant:subscribe', {
      endpoint,
      keys: { p256dh: keys.p256dh, auth: keys.auth },
    })
  }

  /** Rejects when the server doesn't answer in time. */
  async function unsubscribe() {
    await socketStore.request().emitWithAck('participant:unsubscribe')
  }

  function leave() {
    socketStore.socket?.emit('participant:leave')
  }

  return {
    credentials,
    savedName,
    participation,
    summons,
    ending,
    isRestoring,
    dismissSummons,
    open,
    close,
    find,
    join,
    rename,
    reportScore,
    getPushKey,
    subscribe,
    unsubscribe,
    leave,
  }
})
