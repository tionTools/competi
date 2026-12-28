import type { Game, Match } from '@/types/shared/competition'

/** `reported`: one side has entered the score. `disputed`: both have, and the scores differ. */
export type MatchState = 'waiting' | 'preparing' | 'playing' | 'reported' | 'disputed' | 'over'

export function matchState({ score, table, isPrepared, reports }: Match): MatchState {
  if (score) return 'over'
  if (reports.every((report) => report)) return 'disputed'
  if (reports.some((report) => report)) return 'reported'
  if (table !== null) return 'playing'
  return isPrepared ? 'preparing' : 'waiting'
}

/** A score waits for the creator to confirm it or to settle whose is right. */
export const needsCreator = ({ rounds }: Game) =>
  rounds
    .flatMap(({ matches }) => matches)
    .some((match) => ['reported', 'disputed'].includes(matchState(match)))
