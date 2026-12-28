import type { Game, GameFormat, Participant } from '@/types/shared/competition'

export const GAME_FORMATS: Record<
  GameFormat,
  { label: string; description: string; sideSize: number }
> = {
  '1x1': { label: '1×1', description: 'Одиночная', sideSize: 1 },
  '2x2': { label: '2×2', description: 'Парная', sideSize: 2 },
}

/** Enough for the smallest format. */
export const MIN_PARTICIPANTS = 2

export const canPlay = ({ isConfirmed, hasLeft }: Participant) => isConfirmed && !hasLeft

type NamedGame = Pick<Game, 'id' | 'format'>

/** By the game's id. Games of the same format are told apart by a number from the second on. */
export function gameNames(games: NamedGame[]) {
  const counts = new Map<GameFormat, number>()

  return new Map(
    games.map(({ id, format }) => {
      const count = (counts.get(format) ?? 0) + 1
      counts.set(format, count)
      const { label } = GAME_FORMATS[format]
      return [id, count > 1 ? `${label} (${count})` : label]
    }),
  )
}

export const gameLabels = (games: NamedGame[]) =>
  new Map([...gameNames(games)].map(([id, name]) => [id, `Игра ${name}`]))

/** The names of the games each participant or table takes part in. */
export function gameNamesBy<T>(games: Game[], members: (game: Game) => T[]) {
  const names = gameNames(games)
  const byMember = new Map<T, string[]>()
  for (const game of games) {
    for (const member of members(game)) {
      byMember.set(member, [...(byMember.get(member) ?? []), names.get(game.id) ?? ''])
    }
  }
  return byMember
}
