import { i18n } from '@/i18n'
import type { Score } from '@/types/shared/competition'

export const SITE = 'competi.tion'

const { t } = i18n.global

interface Named {
  name: string
  number: string
}

/** For where the number stands next to the name anyway. */
export const participantName = ({ name }: Pick<Named, 'name'>) => name || t('named.participant')

export const participantLabel = ({ name, number }: Named) =>
  name || t('named.participantNumber', { number })

/** For where namesakes must not be mixed up. */
export const fullParticipantLabel = (named: Named) =>
  t('named.participantFull', { name: participantName(named), number: named.number })

export const competitionLabel = ({ name, number }: Named) =>
  name || t('named.competition', { number })

export const flipScore = ([first, second]: Score): Score => [second, first]

export const scoreLabel = (score: Score) => score.join(':')
