// Copied from back/src/shared by `pnpm types:copy` in back. Don't edit it here.

import type {
  Game,
  MatchRef,
  Participant,
  Score,
  Series,
  Sport,
} from "./competition.ts";

/** Whether any of the participant's games has started, and whether they have matches left. */
export type Progress = "not-started" | "playing" | "over";

/** A match as one of its participants sees it: their own side comes first in every score. */
export interface ParticipantMatch extends MatchRef {
  series: Series;
  /** Null while the participants only get ready. */
  table: number | null;
  own: Participant[];
  opponents: Participant[];
  ownReport: Score | null;
  opponentReport: Score | null;
}

/** What a participant may see about the competition and themselves. */
export interface Participation {
  competition: string;
  competitionName: string;
  /** "18:30", or empty when not given. */
  startTime: string;
  sport: Sport;
  number: string;
  name: string;
  isConfirmed: boolean;
  hasNotifications: boolean;
  /** The last one, until the participant has seen it or is called to a table. */
  summons: SentSummons | null;
  progress: Progress;
  /** Being played or about to be. */
  matches: ParticipantMatch[];
  /** The ones the participant is in. */
  games: Game[];
  /** Everyone in `games`. */
  participants: Participant[];
  /** All games of the competition: their names depend on each other. */
  gameFormats: Pick<Game, "id" | "format">[];
}

export interface ParticipantCredentials {
  competition: string;
  number: string;
  secret: string;
}

/** Where a browser's push service takes notifications for it. */
export interface PushTarget {
  endpoint: string;
  keys: { p256dh: string; auth: string };
}

export interface FoundCompetition {
  name: string;
  startTime: string;
  sport: Sport;
  isJoinClosed: boolean;
  isFull: boolean;
}

/** Where a participant is asked to come. */
export type Summons =
  | { to: "referee" }
  | { to: "organizers" }
  | { to: "table"; table: number };

export interface SentSummons {
  summons: Summons;
  /** Milliseconds since the epoch; also tells one from another. */
  sentAt: number;
}

export type JoinError = "not-found" | "closed" | "full";

export type JoinResult =
  | { credentials: ParticipantCredentials; participation: Participation }
  | { error: JoinError };
