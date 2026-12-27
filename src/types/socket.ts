import type { Socket } from 'socket.io-client'
import type { ClientToServerEvents, ServerToClientEvents } from './shared/events'

export type AppSocket = Socket<ServerToClientEvents, ClientToServerEvents>
