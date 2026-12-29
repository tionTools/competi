// Copied from back/src/shared by `pnpm types:copy` in back. Don't edit it here.

import type {
  Competition,
  CompetitionSettings,
  CreationResult,
  CreatorAccess,
  CreatorCredentials,
  GameAddition,
  GameTables,
  MatchRef,
  MatchResult,
  NewCompetition,
  NewGame,
  TableRenumbering,
} from "./competition.ts";
import type {
  FoundCompetition,
  JoinResult,
  ParticipantCredentials,
  Participation,
  PushTarget,
  Summons,
} from "./participation.ts";

export interface ClientToServerEvents {
  "creator:create": (
    payload: NewCompetition,
    ack: (result: CreationResult) => void,
  ) => void;
  "creator:update-settings": (
    payload: CompetitionSettings,
    ack: () => void,
  ) => void;
  /** If another table has that number, the two swap. */
  "creator:renumber-table": (
    payload: TableRenumbering,
    ack: () => void,
  ) => void;
  "creator:set-join-closed": (isClosed: boolean) => void;
  "creator:finish": () => void;
  /** Acknowledges the token of a new `CreatorAccess`; the one before it stops working. */
  "creator:share-access": (ack: (token: string) => void) => void;
  /** Acknowledges null when it has been used or is out of date. */
  "creator:take-access": (
    payload: CreatorAccess,
    ack: (credentials: CreatorCredentials | null) => void,
  ) => void;
  "creator:confirm": (participant: string) => void;
  "creator:rename": (
    payload: { participant: string; name: string },
    ack: () => void,
  ) => void;
  "creator:remove": (participant: string) => void;
  /** For a participant of a game, who can't be removed: the same as if they had left. */
  "creator:mark-left": (participant: string) => void;
  /** Asks the participant to come. Acknowledges false when they have neither a connection nor notifications. */
  "creator:summon": (
    payload: { participant: string; summons: Summons },
    ack: (isDelivered: boolean) => void,
  ) => void;
  /** Acknowledges false when the competition is full. */
  "creator:add-participant": (
    name: string,
    ack: (isAdded: boolean) => void,
  ) => void;
  /** Acknowledges the id of the created game. */
  "creator:create-game": (payload: NewGame, ack: (id: string) => void) => void;
  /** The new sides play everyone; the matches that exist stay. */
  "creator:add-sides": (payload: GameAddition, ack: () => void) => void;
  /** A match already played at a table taken from the game is finished there. */
  "creator:set-game-tables": (payload: GameTables, ack: () => void) => void;
  "creator:remove-game": (game: string) => void;
  "creator:start-game": (game: string) => void;
  /** Warns the participants of a waiting match. */
  "creator:prepare-match": (payload: MatchRef) => void;
  /** Ends the match, or corrects the score of one that is over. */
  "creator:set-score": (payload: MatchResult, ack: () => void) => void;
  "participant:find": (
    competition: string,
    ack: (found: FoundCompetition | null) => void,
  ) => void;
  "participant:join": (
    payload: { competition: string; name: string },
    ack: (result: JoinResult) => void,
  ) => void;
  "participant:rename": (name: string, ack: () => void) => void;
  "participant:leave": () => void;
  /** Their own side comes first in the score. */
  "participant:report-score": (payload: MatchResult, ack: () => void) => void;
  "participant:visibility": (isVisible: boolean) => void;
  /** They have seen the message sent at that time. */
  "participant:dismiss-summons": (sentAt: number) => void;
  /** From now on the participant also gets system notifications. */
  "participant:subscribe": (payload: PushTarget, ack: () => void) => void;
  "participant:unsubscribe": (ack: () => void) => void;
  /** The key a browser subscribes with, or null when the server can't send notifications. */
  "push:key": (ack: (key: string | null) => void) => void;
}

export interface ServerToClientEvents {
  "creator:competition": (competition: Competition) => void;
  "creator:finished": () => void;
  /** Another device runs the competition too from now on. */
  "creator:access-taken": () => void;
  "participant:participation": (participation: Participation) => void;
  "participant:removed": () => void;
  "participant:left": () => void;
  "participant:finished": () => void;
}

/** What the client sends when it connects. */
export interface SocketAuth {
  creator?: CreatorCredentials;
  participant?: ParticipantCredentials;
}
