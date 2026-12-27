import type { Score } from '@/types/shared/competition'

interface Named {
  name: string
  number: string
}

/** For where the number stands next to the name anyway. */
export const participantName = ({ name }: Pick<Named, 'name'>) => name || 'Участник'

export const participantLabel = ({ name, number }: Named) => name || `Участник ${number}`

export const competitionLabel = ({ name, number }: Named) => name || `Соревнование ${number}`

export const flipScore = ([first, second]: Score): Score => [second, first]

export const scoreLabel = (score: Score) => score.join(':')
