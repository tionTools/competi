import { StorageSerializers, useLocalStorage } from '@vueuse/core'
import { defineStore } from 'pinia'
import { computed, ref } from 'vue'
import { useSocketStore } from './socket'
import type {
  Competition,
  CompetitionSettings,
  CreatorAccess,
  CreatorCredentials,
  GameAddition,
  GameTables,
  MatchRef,
  MatchResult,
  NewCompetition,
  NewGame,
  TableRenumbering,
} from '@/types/shared/competition'
import type { Summons } from '@/types/shared/participation'

export const useCreatorStore = defineStore('creator', () => {
  const socketStore = useSocketStore()

  const credentials = useLocalStorage<CreatorCredentials | null>('creator', null, {
    serializer: StorageSerializers.object,
  })
  const competition = ref<Competition | null>(null)
  /** Of this device, not of the competition. */
  const isJoinSoundOn = useLocalStorage('creator-join-sound', true)
  /** The last competition's name: the next one starts with it. */
  const savedName = useLocalStorage('creator-name', '')
  const isFinished = ref(false)
  /** How many times another device has got access while this page is open. */
  const takenAccesses = ref(0)
  const isRestoring = computed(() => !!credentials.value && !competition.value)

  function open() {
    isFinished.value = false
    socketStore.connect(
      () => (credentials.value ? { creator: credentials.value } : {}),
      (socket) => {
        socket.on('creator:competition', (received) => {
          competition.value = received
          savedName.value = received.name
        })
        socket.on('creator:access-taken', () => {
          takenAccesses.value++
        })
        socket.on('creator:finished', () => {
          credentials.value = null
          competition.value = null
          isFinished.value = true
        })
      },
    )
  }

  function close() {
    socketStore.disconnect()
    competition.value = null
  }

  /** False when there are too many competitions from this network. Rejects when the server doesn't answer in time. */
  async function create(input: NewCompetition) {
    const result = await socketStore.request().emitWithAck('creator:create', input)
    if ('error' in result) return false
    credentials.value = result.credentials
    competition.value = result.competition
    savedName.value = input.name
    isFinished.value = false
    return true
  }

  /** For a link that opens the competition on another device. Rejects when the server doesn't answer in time. */
  function shareAccess() {
    return socketStore.request().emitWithAck('creator:share-access')
  }

  /** Replaces this device's own competition. False when the link doesn't work any more. Rejects when the server doesn't answer in time. */
  async function takeAccess(access: CreatorAccess) {
    const received = await socketStore.request().emitWithAck('creator:take-access', access)
    if (!received) return false
    credentials.value = received
    competition.value = null
    savedName.value = ''
    open()
    return true
  }

  /** Rejects when the server doesn't answer in time. */
  async function updateSettings(settings: CompetitionSettings) {
    await socketStore.request().emitWithAck('creator:update-settings', settings)
    savedName.value = settings.name
  }

  /** Rejects when the server refuses or doesn't answer in time. */
  async function renumberTable(renumbering: TableRenumbering) {
    await socketStore.request().emitWithAck('creator:renumber-table', renumbering)
  }

  function setJoinClosed(isClosed: boolean) {
    socketStore.socket?.emit('creator:set-join-closed', isClosed)
  }

  function finish() {
    socketStore.socket?.emit('creator:finish')
  }

  function confirm(participant: string) {
    socketStore.socket?.emit('creator:confirm', participant)
  }

  /** Rejects when the server doesn't answer in time. */
  async function rename(participant: string, name: string) {
    await socketStore.request().emitWithAck('creator:rename', { participant, name })
  }

  function remove(participant: string) {
    socketStore.socket?.emit('creator:remove', participant)
  }

  function markLeft(participant: string) {
    socketStore.socket?.emit('creator:mark-left', participant)
  }

  /** False when there are no places left. Rejects when the server doesn't answer in time. */
  function addParticipant(name: string) {
    return socketStore.request().emitWithAck('creator:add-participant', name)
  }

  /** Resolves to the game's id. Rejects when the server refuses or doesn't answer in time. */
  function createGame(input: NewGame) {
    return socketStore.request().emitWithAck('creator:create-game', input)
  }

  /** Rejects when the server refuses or doesn't answer in time. */
  async function addSides(addition: GameAddition) {
    await socketStore.request().emitWithAck('creator:add-sides', addition)
  }

  /** Rejects when the server refuses or doesn't answer in time. */
  async function setGameTables(input: GameTables) {
    await socketStore.request().emitWithAck('creator:set-game-tables', input)
  }

  function removeGame(game: string) {
    socketStore.socket?.emit('creator:remove-game', game)
  }

  function startGame(game: string) {
    socketStore.socket?.emit('creator:start-game', game)
  }

  /** Resolves to false when the participant has no connection. Rejects when the server doesn't answer in time. */
  function summon(participant: string, summons: Summons) {
    return socketStore.request().emitWithAck('creator:summon', { participant, summons })
  }

  function prepareMatch(match: MatchRef) {
    socketStore.socket?.emit('creator:prepare-match', match)
  }

  /** Rejects when the server refuses or doesn't answer in time. */
  async function setScore(result: MatchResult) {
    await socketStore.request().emitWithAck('creator:set-score', result)
  }

  return {
    credentials,
    competition,
    isJoinSoundOn,
    savedName,
    isFinished,
    takenAccesses,
    isRestoring,
    open,
    close,
    create,
    shareAccess,
    takeAccess,
    updateSettings,
    renumberTable,
    setJoinClosed,
    finish,
    confirm,
    rename,
    remove,
    markLeft,
    addParticipant,
    createGame,
    addSides,
    setGameTables,
    removeGame,
    startGame,
    summon,
    prepareMatch,
    setScore,
  }
})
