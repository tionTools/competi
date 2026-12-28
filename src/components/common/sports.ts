import type { Component } from 'vue'
import PaddleIcon from '@/components/icons/PaddleIcon.vue'
import ShuttlecockIcon from '@/components/icons/ShuttlecockIcon.vue'
import type { Sport } from '@/types/shared/competition'
import CourtIcon from './CourtIcon.vue'
import TableIcon from './TableIcon.vue'

export const SPORT_LABELS: Record<Sport, string> = {
  'table-tennis': 'Настольный теннис',
  badminton: 'Бадминтон',
}

export const SPORT_EMBLEMS: Record<Sport, Component> = {
  'table-tennis': PaddleIcon,
  badminton: ShuttlecockIcon,
}

export const PLACE_ICONS: Record<Sport, Component> = {
  'table-tennis': TableIcon,
  badminton: CourtIcon,
}

/** What matches are played at. */
export const PLACE_LABELS: Record<
  Sport,
  { one: string; many: string; count: string; to: string; atLeastOne: string; at: string }
> = {
  'table-tennis': {
    one: 'Стол',
    many: 'Столы',
    count: 'столов',
    to: 'столу',
    atLeastOne: 'один стол',
    at: 'столах',
  },
  badminton: {
    one: 'Площадка',
    many: 'Площадки',
    count: 'площадок',
    to: 'площадке',
    atLeastOne: 'одну площадку',
    at: 'площадках',
  },
}

/** "Столы 1, 2, 3", or "Стол 1". */
export function placesLabel(sport: Sport, tables: number[]) {
  const { one, many } = PLACE_LABELS[sport]
  return `${tables.length > 1 ? many : one} ${tables.join(', ')}`
}
