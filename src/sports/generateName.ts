import type { Language } from '@/lib/languages'
import { generateOther, pick } from '@/lib/random'
import type { Sport } from '@/types/shared/competition'

interface NameParts {
  beginnings: string[]
  /** In such a form that each one fits any beginning. */
  endings: string[]
  readyMade: string[]
}

export interface SportNames {
  competition: NameParts
  participant: NameParts
}

/** Each language has jokes of its own, not translations: a pun doesn't survive one. */
const LISTS: Record<Sport, Record<Language, () => Promise<{ default: SportNames }>>> = {
  'table-tennis': {
    de: () => import('./table-tennis/names/de'),
    en: () => import('./table-tennis/names/en'),
    ro: () => import('./table-tennis/names/ro'),
    ru: () => import('./table-tennis/names/ru'),
    uk: () => import('./table-tennis/names/uk'),
    zh: () => import('./table-tennis/names/zh'),
  },
  badminton: {
    de: () => import('./badminton/names/de'),
    en: () => import('./badminton/names/en'),
    ro: () => import('./badminton/names/ro'),
    ru: () => import('./badminton/names/ru'),
    uk: () => import('./badminton/names/uk'),
    zh: () => import('./badminton/names/zh'),
  },
}

/** In Chinese what something is about comes first, and nothing stands between. */
const combine = (language: Language, beginning: string, ending: string) =>
  language === 'zh' ? ending + beginning : `${beginning} ${ending}`

/** The result is plain text, the same for everyone who sees it. Rejects when the sport's list could not be loaded. */
export async function generateName(
  sport: Sport,
  language: Language,
  kind: keyof SportNames,
  current = '',
) {
  const { default: names } = await LISTS[sport][language]()
  const { beginnings, endings, readyMade } = names[kind]

  return generateOther(
    () =>
      Math.random() < 0.5 ? pick(readyMade) : combine(language, pick(beginnings), pick(endings)),
    current,
  )
}
