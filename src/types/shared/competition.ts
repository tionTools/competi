// Copied from back/src/shared by `pnpm types:copy` in back. Don't edit it here.

export type Sport = "table-tennis" | "badminton";

/** `online`: connected, but the page is hidden. `active`: looking at the page. */
export type Presence = "offline" | "online" | "active";

/** `sent`: the page has not been opened since. `shown`: it is on the page, not closed yet. */
export type SummonsState = "sent" | "shown";

export interface Participant {
  number: string;
  /** Empty when not given. */
  name: string;
  isConfirmed: boolean;
  isManual: boolean;
  /** Null for someone added manually: they have no connection to track. */
  presence: Presence | null;
  /** Can be reached with a system notification when the page is closed. */
  hasNotifications: boolean;
  /** Of the creator's message; null when there is none, or it has been read or forgotten. */
  summonsState: SummonsState | null;
  /** Left while in a game: kept because the game refers to them. */
  hasLeft: boolean;
}

/** How many people play on each side. */
export type GameFormat = "1x1" | "2x2";

/** How many matches the same opponents play. */
export type Series =
  | "first-to-two"
  | "first-to-three"
  | "two-matches"
  | "three-matches";

/** Set by the creator instead of the draw: those who already stand at the table. */
export interface FirstMatch {
  table: number;
  /** Indexes in the game's `sides`. */
  sides: [number, number];
}

export interface NewGame {
  format: GameFormat;
  series: Series;
  /** Numbers of the competition's tables. */
  tables: number[];
  /** Who plays against whom: the participants' numbers, one a side in 1x1 and two in 2x2. */
  sides: string[][];
  /** The rest of the first round is drawn. */
  firstRound: FirstMatch[];
}

/** New sides for a game that already exists. */
export interface GameAddition {
  game: string;
  sides: string[][];
}

export interface GameTables {
  game: string;
  tables: number[];
}

/** Matches won by each side, in the order of the match's `sides`. */
export type Score = [number, number];

/** Everything two sides play against each other. It waits without a table and a score. */
export interface Match {
  /** Unique within the game. */
  id: string;
  /** Who plays whom, as indexes in the game's `sides`. */
  sides: [number, number];
  /** Where it is being played right now. */
  table: number | null;
  /** Where the creator has set it to begin; null once the game has started. */
  plannedTable: number | null;
  /** The creator has warned its participants that they play soon. */
  isPrepared: boolean;
  /** What each side says the score is, while the match is being played. */
  reports: [Score | null, Score | null];
  /** Set when the match is over. */
  score: Score | null;
  /** Nobody played: the score was given because someone in it had left. */
  isForfeit: boolean;
}

export interface Round {
  matches: Match[];
}

export interface MatchRef {
  game: string;
  match: string;
}

export interface MatchResult extends MatchRef {
  score: Score;
}

export interface SideResult {
  points: number;
  /** Shared by those with the same points. Null until the first match is over. */
  place: number | null;
}

export interface Game extends Omit<NewGame, "firstRound"> {
  id: string;
  /** Matches get tables only in a started game. */
  isStarted: boolean;
  rounds: Round[];
  /** In the order of `sides`. */
  results: SideResult[];
}

export interface CompetitionSettings {
  /** Empty when not given. */
  name: string;
  /** When it is planned to begin, as "18:30" on the clock there. Empty when not given; starts nothing. */
  startTime: string;
  tableCount: number;
}

/** The sport is chosen once: it cannot be changed later. */
export interface NewCompetition extends CompetitionSettings {
  sport: Sport;
}

/** The creator gives a table the number it really has. */
export interface TableRenumbering {
  table: number;
  number: number;
}

export interface Competition extends Omit<NewCompetition, "tableCount"> {
  number: string;
  /** Their numbers, in any order: a table keeps its place when its number changes. */
  tables: number[];
  /** New people cannot join; the creator still can add them by hand. */
  isJoinClosed: boolean;
  participants: Participant[];
  maxParticipants: number;
  games: Game[];
}

export interface CreatorCredentials {
  number: string;
  secret: string;
}

/** From a link made on one of the creator's devices: it works once, on another one, and not for long. */
export interface CreatorAccess {
  number: string;
  token: string;
}

/** `too-many`: there are several competitions from the same network, and all of them are in use. */
export type CreationResult =
  | { credentials: CreatorCredentials; competition: Competition }
  | { error: "too-many" };
