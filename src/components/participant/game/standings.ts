import { plural } from '@/lib/plural'
import type { Game } from '@/types/shared/competition'

export interface Standing {
  /** The index in the game's `sides`. */
  side: number
  /** The participants' numbers. */
  numbers: string[]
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
      numbers,
      isOwn: numbers.includes(ownNumber),
      points: results[side]?.points ?? 0,
      place: results[side]?.place ?? null,
    }))
    .sort((a, b) => b.points - a.points)

export const countMatchesLeft = ({ rounds }: Game, side: number) =>
  rounds
    .flatMap(({ matches }) => matches)
    .filter(({ sides, score }) => !score && sides.includes(side)).length

export const pointsLabel = (points: number) => plural(points, ['очко', 'очка', 'очков'])
