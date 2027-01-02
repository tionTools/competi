import { gameProgress } from '@/components/common/gameProgress'
import { i18n } from '@/i18n'
import type { Game } from '@/types/shared/competition'

export interface GameEnd {
  game: Game
  place: number
  /** The first place may be shared. Without a point it is nobody's: everyone has left. */
  isWon: boolean
}

/** Null until everyone in the game has played. */
export function gameEndOf(game: Game, number: string): GameEnd | null {
  const result = game.results[game.sides.findIndex((members) => members.includes(number))]
  if (!game.isStarted || !gameProgress(game).isOver || !result?.place) return null
  return { game, place: result.place, isWon: result.place === 1 && result.points > 0 }
}

export const placeText = ({ place, isWon }: GameEnd) =>
  isWon ? i18n.global.t('gameEnd.firstPlace') : i18n.global.t('gameEnd.place', { place })
