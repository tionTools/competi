import { flipScore, scoreLabel } from '@/components/common/labels'
import type { Game, Score } from '@/types/shared/competition'

/** A match as one of its sides sees it: their score comes first. */
export interface SideMatch {
  /** The indexes in the game's `sides`. */
  side: number
  opponent: number
  /** Where it is being played right now. */
  table: number | null
  score: Score | null
  isForfeit: boolean
}

/** Playing now, then to come, then over; each in the order they are played. */
export function sideMatchesOf({ rounds }: Game, side: number): SideMatch[] {
  const matches = rounds
    .flatMap((round) => round.matches)
    .filter(({ sides }) => sides.includes(side))
    .map(({ sides: [first, second], table, score, isForfeit }) => ({
      side,
      opponent: first === side ? second : first,
      table,
      score: score && first !== side ? flipScore(score) : score,
      isForfeit,
    }))
  return [
    ...matches.filter(({ table }) => table !== null),
    ...matches.filter(({ table, score }) => table === null && !score),
    ...matches.filter(({ score }) => score),
  ]
}

export function outcomeOf({ score, isForfeit }: Pick<SideMatch, 'isForfeit'> & { score: Score }) {
  const [own, other] = score
  if (isForfeit) {
    if (own === other) return { value: '', label: 'Не играли', isWon: false }
    return { value: '', label: own > other ? 'Тех. победа' : 'Выбыл', isWon: own > other }
  }
  const label = own > other ? 'Победа' : own < other ? 'Поражение' : 'Ничья'
  return { value: scoreLabel(score), label, isWon: own > other }
}
