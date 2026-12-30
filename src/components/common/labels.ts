import type { Score } from '@/types/shared/competition'

export const SITE = 'competi.tion'

interface Named {
  name: string
  number: string
}

/** For where the number stands next to the name anyway. */
export const participantName = ({ name }: Pick<Named, 'name'>) => name || 'Участник'

export const participantLabel = ({ name, number }: Named) => name || `Участник ${number}`

/** For where namesakes must not be mixed up. */
export const fullParticipantLabel = (named: Named) =>
  `${participantName(named)}\u00a0№\u00a0${named.number}`

export const competitionLabel = ({ name, number }: Named) => name || `Турнир ${number}`

export const flipScore = ([first, second]: Score): Score => [second, first]

export const scoreLabel = (score: Score) => score.join(':')
