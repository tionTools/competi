import type { Sound } from '@/lib/sounds'
import type { Participation } from '@/types/shared/participation'

export type Step =
  | 'acceptance'
  | 'game'
  | 'start'
  | 'waiting'
  | 'preparation'
  | 'match'
  | 'score'
  | 'played'
  | 'finish'

/** The part of the path a step is in: `match` goes round again for every match. */
type Part = 'entry' | 'match' | 'end'

/** `sound` is the one that announces the step. Their titles are `roadmap.steps` in the messages. */
export const STEPS: { id: Step; part: Part; sound?: Sound }[] = [
  { id: 'acceptance', part: 'entry' },
  { id: 'game', part: 'entry', sound: 'confirmed' },
  { id: 'start', part: 'entry' },
  { id: 'waiting', part: 'match' },
  { id: 'preparation', part: 'match', sound: 'prepare' },
  { id: 'match', part: 'match', sound: 'match' },
  { id: 'score', part: 'match' },
  { id: 'played', part: 'end' },
  { id: 'finish', part: 'end', sound: 'finished' },
]

/** One at a time: being played goes before about to be. */
export const currentMatch = ({ matches }: Participation) =>
  matches.find(({ table }) => table !== null) ?? matches[0]

/** Never `finish`: when the competition is over, its page is gone. */
export function currentStep(participation: Participation): Step {
  const { isConfirmed, games, progress } = participation
  if (!isConfirmed) return 'acceptance'
  const match = currentMatch(participation)
  if (match) {
    if (match.table === null) return 'preparation'
    return match.ownReport ? 'score' : 'match'
  }
  if (progress === 'playing') return 'waiting'
  if (games.length === 0) return 'game'
  return games.some(({ isStarted }) => !isStarted) ? 'start' : 'played'
}

/** Whether they were called to the table straight away. Before that nobody knows. */
export function isUnprepared(participation: Participation) {
  const current = currentMatch(participation)
  if (!current || current.table === null) return false
  const match = participation.games
    .find(({ id }) => id === current.game)
    ?.rounds.flatMap(({ matches }) => matches)
    .find(({ id }) => id === current.match)
  return match?.isPrepared === false
}

export function countMatches({ games, number }: Participation) {
  const own = games
    .filter(({ isStarted }) => isStarted)
    .flatMap(({ sides, rounds }) => {
      const side = sides.findIndex((members) => members.includes(number))
      return rounds.flatMap(({ matches }) => matches.filter((match) => match.sides.includes(side)))
    })
  return { played: own.filter(({ score }) => score).length, total: own.length }
}
