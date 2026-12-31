import { i18n } from '@/i18n'
import type { Game } from '@/types/shared/competition'

export interface Standing {
  /** The index in the game's `sides`. */
  side: number
  isOwn: boolean
  points: number
  /** Null until the first match is over. */
  place: number | null
}

/** Best first; those with the same points stay in the order of the draw. */
export const standingsOf = ({ sides, results }: Game, ownNumber: string): Standing[] =>
  sides
    .map((numbers, side) => ({
      side,
      isOwn: numbers.includes(ownNumber),
      points: results[side]?.points ?? 0,
      place: results[side]?.place ?? null,
    }))
    .sort((a, b) => b.points - a.points)

export const pointsLabel = (points: number) => i18n.global.t('gameView.points', points)
