import type { Game } from '@/types/shared/competition'

export function gameProgress(game: Game) {
  const matches = game.rounds.flatMap((round) => round.matches)
  const total = matches.length
  const played = matches.filter(({ score }) => score).length
  const isOver = played === total

  return {
    total,
    played,
    isOver,
    /** Everyone who shares the first place. Empty until the game is over. */
    winners: isOver ? game.sides.filter((_, side) => game.results[side]?.place === 1) : [],
  }
}
