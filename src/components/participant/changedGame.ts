import type { Participation, ParticipantMatch } from '@/types/shared/participation'

const isSame = (a: ParticipantMatch, b: ParticipantMatch) =>
  a.game === b.game && a.match === b.match

/** The game something has just happened in to the participant: called, warned, played, started or added. */
export function changedGame(previous: Participation, current: Participation): string | undefined {
  const news = current.matches.filter((match) => {
    const known = previous.matches.find((other) => isSame(other, match))
    return !known || (known.table === null && match.table !== null)
  })
  const called = news.find(({ table }) => table !== null) ?? news[0]
  if (called) return called.game

  const known = new Map(previous.games.map((game) => [game.id, game]))
  const changed =
    current.games.find(({ id, isStarted }) => isStarted && !known.get(id)?.isStarted) ??
    current.games.find(({ id }) => !known.has(id))
  if (changed) return changed.id

  const over = previous.matches.find(
    (match) => !current.matches.some((other) => isSame(other, match)),
  )
  return current.games.find(({ id }) => id === over?.game)?.id
}
