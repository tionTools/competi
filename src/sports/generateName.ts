import { generateOther, pick } from '@/lib/random'
import type { Sport } from '@/types/shared/competition'

interface NameParts {
  beginnings: string[]
  /** In the genitive, so that each one follows any beginning. */
  endings: string[]
  readyMade: string[]
}

export interface SportNames {
  competition: NameParts
  participant: NameParts
}

const LISTS: Record<Sport, () => Promise<{ default: SportNames }>> = {
  'table-tennis': () => import('./table-tennis/names'),
  badminton: () => import('./badminton/names'),
}

/** Rejects when the sport's list could not be loaded. */
export async function generateName(sport: Sport, kind: keyof SportNames, current = '') {
  const { default: names } = await LISTS[sport]()
  const { beginnings, endings, readyMade } = names[kind]

  return generateOther(
    () => (Math.random() < 0.5 ? pick(readyMade) : `${pick(beginnings)} ${pick(endings)}`),
    current,
  )
}
