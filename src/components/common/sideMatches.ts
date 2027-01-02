import { flipScore, scoreLabel } from '@/components/common/labels'
import { i18n } from '@/i18n'
import type { Game, Match, Score } from '@/types/shared/competition'

/** A match as one of its sides sees it: their score comes first. */
export interface SideMatch {
  id: string
  /** The indexes in the game's `sides`. */
  side: number
  opponent: number
  /** Where it is being played right now. */
  table: number | null
  score: Score | null
  isForfeit: boolean
}

function fromSide({ id, sides, table, score, isForfeit }: Match, side: number): SideMatch {
  const [first, second] = sides
  const isFirst = first === side
  return {
    id,
    side,
    opponent: isFirst ? second : first,
    table,
    score: score && !isFirst ? flipScore(score) : score,
    isForfeit,
  }
}

/** By side, then by opponent: every match is there twice, once as each of its sides sees it. */
export function matchGridOf({ sides, rounds }: Game) {
  const grid = sides.map(() => new Map<number, SideMatch>())
  for (const match of rounds.flatMap(({ matches }) => matches)) {
    for (const side of match.sides) {
      const seen = fromSide(match, side)
      grid[side]?.set(seen.opponent, seen)
    }
  }
  return grid
}

/** Playing now, then to come, then over; each in the order they are played. */
export function sideMatchesOf({ rounds }: Game, side: number): SideMatch[] {
  const matches = rounds
    .flatMap((round) => round.matches)
    .filter(({ sides }) => sides.includes(side))
    .map((match) => fromSide(match, side))
  return [
    ...matches.filter(({ table }) => table !== null),
    ...matches.filter(({ table, score }) => table === null && !score),
    ...matches.filter(({ score }) => score),
  ]
}

export function outcomeOf({ score, isForfeit }: Pick<SideMatch, 'isForfeit'> & { score: Score }) {
  const { t } = i18n.global
  const [own, other] = score
  if (isForfeit) {
    if (own === other) return { value: '', label: t('results.notPlayed'), isWon: false }
    return {
      value: '',
      label: t(own > other ? 'results.forfeitWin' : 'results.forfeitLoss'),
      isWon: own > other,
    }
  }
  const label = t(own > other ? 'results.win' : own < other ? 'results.loss' : 'results.draw')
  return { value: scoreLabel(score), label, isWon: own > other }
}
