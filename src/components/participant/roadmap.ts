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

/** In the order they are gone through; from `waiting` to `score` again for every match. */
export const STEPS: { id: Step; title: string; hasSound?: true }[] = [
  { id: 'acceptance', title: 'Приём в соревнование', hasSound: true },
  { id: 'game', title: 'Добавление в игру' },
  { id: 'start', title: 'Начало игры' },
  { id: 'waiting', title: 'Ожидание матча' },
  { id: 'preparation', title: 'Подготовка к матчу', hasSound: true },
  { id: 'match', title: 'Матч', hasSound: true },
  { id: 'score', title: 'Подтверждение счёта' },
  { id: 'played', title: 'Все матчи сыграны' },
  { id: 'finish', title: 'Завершение соревнования', hasSound: true },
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

export function countMatches({ games, number }: Participation) {
  const own = games
    .filter(({ isStarted }) => isStarted)
    .flatMap(({ sides, rounds }) => {
      const side = sides.findIndex((members) => members.includes(number))
      return rounds.flatMap(({ matches }) => matches.filter((match) => match.sides.includes(side)))
    })
  return { played: own.filter(({ score }) => score).length, total: own.length }
}
