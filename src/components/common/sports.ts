import type { Component } from 'vue'
import PaddleIcon from '@/components/icons/PaddleIcon.vue'
import ShuttlecockIcon from '@/components/icons/ShuttlecockIcon.vue'
import { i18n } from '@/i18n'
import type { Sport } from '@/types/shared/competition'
import CourtIcon from './CourtIcon.vue'
import TableIcon from './TableIcon.vue'

export const SPORT_EMBLEMS: Record<Sport, Component> = {
  'table-tennis': PaddleIcon,
  badminton: ShuttlecockIcon,
}

export const PLACE_ICONS: Record<Sport, Component> = {
  'table-tennis': TableIcon,
  badminton: CourtIcon,
}

/** Only for what is not translated yet; the rest takes `places` from the messages. */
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
  const { t } = i18n.global
  return tables.length > 1
    ? t(`places.${sport}.list`, { tables: tables.join(', ') })
    : t(`places.${sport}.numbered`, { table: tables[0] })
}
