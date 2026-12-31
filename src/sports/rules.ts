import { inject, type InjectionKey, type ShallowRef } from 'vue'
import type { GameFormat, Score, Series, Sport } from '@/types/shared/competition'

/** Played until someone has enough wins, or always the same number of matches. */
export type SeriesKind = 'wins' | 'matches'

interface SeriesDetails {
  /** Where the messages have its `label`, `inText` and `description`. */
  texts: string
  kind: SeriesKind
  /** The ones a match can end with. The server checks them too: back/src/sports/. */
  scores: Score[]
}

export interface SportRules {
  /** The series offered for each format. A format left out isn't played. */
  formats: Partial<Record<GameFormat, Series[]>>
  series: Partial<Record<Series, SeriesDetails>>
}

const RULES: Record<Sport, () => Promise<{ default: SportRules }>> = {
  'table-tennis': () => import('./table-tennis/rules'),
  badminton: () => import('./badminton/rules'),
}

/** Rejects when the rules could not be loaded. */
export const loadRules = async (sport: Sport) => (await RULES[sport]()).default

type LoadedRules = Readonly<ShallowRef<SportRules | undefined>>

export const RULES_KEY: InjectionKey<LoadedRules> = Symbol('sport rules')

/** Only inside `SportRulesProvider`. Undefined until the rules have loaded. */
export function useSportRules() {
  const rules = inject(RULES_KEY)
  if (!rules) throw new Error('No SportRulesProvider above')
  return rules
}
