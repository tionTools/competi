import type { Game, Match, Participant } from '@/types/shared/competition'

const person = (number: string, name: string, rest: Partial<Participant> = {}): Participant => ({
  number,
  name,
  isConfirmed: true,
  isManual: false,
  presence: 'active',
  hasNotifications: true,
  summonsState: null,
  hasLeft: false,
  ...rest,
})

export const anna = person('1', 'Анна')
export const boris = person('2', 'Борис', { isManual: true, presence: null })
/** As long as a name can be: `MAX_PARTICIPANT_NAME_LENGTH`. */
export const longNamed = person('3', 'Владимир Преображенский-Иванов', {
  presence: 'online',
  summonsState: 'sent',
})
export const longNames = [
  longNamed,
  person('78', 'Александра Константинопольская'),
  person('90', 'Маргарита Рождественская-Белых'),
] as const
export const gone = person('4', 'Геннадий', { hasLeft: true, presence: 'offline' })
export const nameless = person('15', '', { hasNotifications: false, summonsState: 'shown' })
export const dina = person('6', 'Дина', { presence: 'offline', hasNotifications: false })

export const participants = [anna, boris, longNamed, nameless, dina]
export const byNumber = new Map(participants.map((one) => [one.number, one]))

export const match = (rest: Partial<Match> = {}): Match => ({
  id: 'match',
  sides: [0, 1],
  table: null,
  plannedTable: null,
  reports: [null, null],
  score: null,
  isForfeit: false,
  ...rest,
})

export const game: Game = {
  id: 'game',
  format: '1x1',
  series: 'first-to-two',
  tables: [1, 2],
  sides: [['1'], ['2'], ['3']],
  isStarted: true,
  rounds: [{ matches: [match({ table: 1 })] }],
  results: [
    { points: 0, place: null },
    { points: 0, place: null },
    { points: 0, place: null },
  ],
}
