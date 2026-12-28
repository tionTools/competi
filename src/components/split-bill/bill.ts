import type { Participant } from '@/types/shared/competition'

/** Whoever and whatever is left out is kept, not what is in: those who come later are in by default. */
export interface BillDraft {
  total: string
  rate: string
  skippedTables: number[]
  skippedPeople: string[]
  /** Minutes by the participant's number. */
  late: Record<string, number>
}

export interface Share {
  participant: Participant
  minutes: number
  /** In hundredths, like every amount here. */
  due: number
}

export interface Bill {
  total: number
  /** For an hour at one table. */
  rate: number
  tables: number[]
  minutes: number
  /** The minutes had to be rounded. */
  isRounded: boolean
  shares: Share[]
}

export const DAY = 24 * 60

export const emptyDraft = (): BillDraft => ({
  total: '',
  rate: '',
  skippedTables: [],
  skippedPeople: [],
  late: {},
})

/** In hundredths; 0 for anything that isn't an amount. */
export function parseAmount(text: string) {
  const value = text.replace(/\s/g, '').replace(',', '.')
  if (!/^\d{1,7}(\.\d{1,2})?$/.test(value)) return 0
  const [whole = '', fraction = ''] = value.split('.')
  return Number(whole) * 100 + Number(fraction.padEnd(2, '0'))
}

export const formatAmount = (hundredths: number) =>
  new Intl.NumberFormat('ru', {
    minimumFractionDigits: hundredths % 100 ? 2 : 0,
    maximumFractionDigits: 2,
  }).format(hundredths / 100)

export function formatDuration(minutes: number) {
  const hours = Math.floor(minutes / 60)
  const rest = minutes % 60
  return [hours > 0 && `${hours}\u00a0ч`, (rest > 0 || hours === 0) && `${rest}\u00a0мин`]
    .filter(Boolean)
    .join('\u00a0')
}

export const formatRentTime = ({ minutes, isRounded }: Pick<Bill, 'minutes' | 'isRounded'>) =>
  `${isRounded ? '≈\u00a0' : ''}${formatDuration(minutes)}`

/** How long the tables were rented, all for the same time. 0 when it is under a minute or over a day. */
export function rentTime(total: number, rate: number, tableCount: number) {
  const exact = rate > 0 && tableCount > 0 ? (total * 60) / (rate * tableCount) : 0
  const minutes = exact >= 1 && exact <= DAY ? Math.round(exact) : 0
  return { minutes, isRounded: minutes !== exact }
}

/** By the time of each, adding up to exactly `total`: what rounding down leaves goes to the largest remainders. */
export function splitBill(total: number, people: Omit<Share, 'due'>[]): Share[] {
  const allMinutes = people.reduce((sum, { minutes }) => sum + minutes, 0)
  const parts = people.map((person) => ({
    ...person,
    due: Math.floor((total * person.minutes) / allMinutes),
    remainder: (total * person.minutes) % allMinutes,
  }))
  const left = total - parts.reduce((sum, { due }) => sum + due, 0)
  const luckless = new Set([...parts].sort((a, b) => b.remainder - a.remainder).slice(0, left))
  return parts.map((part) => ({
    participant: part.participant,
    minutes: part.minutes,
    due: part.due + (luckless.has(part) ? 1 : 0),
  }))
}
