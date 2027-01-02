import type { Participation, ParticipantMatch } from '@/types/shared/participation'

const isSame = (a: ParticipantMatch, b: ParticipantMatch) =>
  a.game === b.game && a.match === b.match

/** The game something has just happened in to the participant: called, played, started or added. */
export function changedGame(previous: Participation, current: Participation): string | undefined {
  const called = current.matches.find(
    (match) => !previous.matches.some((other) => isSame(other, match)),
  )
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
