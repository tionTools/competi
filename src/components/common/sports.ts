import { Shuttlecock, TableTennis } from '@lucide/vue'
import type { Component } from 'vue'
import PaddleIcon from '@/components/icons/PaddleIcon.vue'
import type { Sport } from '@/types/shared/competition'
import CourtIcon from './CourtIcon.vue'
import TableIcon from './TableIcon.vue'

export const SPORT_LABELS: Record<Sport, string> = {
  'table-tennis': 'Настольный теннис',
  badminton: 'Бадминтон',
}

export const SPORT_ICONS: Record<Sport, Component> = {
  'table-tennis': TableTennis,
  badminton: Shuttlecock,
}

/** In colour, for where the sport is introduced. The design has no shuttlecock yet. */
export const SPORT_EMBLEMS: Record<Sport, Component> = {
  'table-tennis': PaddleIcon,
  badminton: Shuttlecock,
}

export const PLACE_ICONS: Record<Sport, Component> = {
  'table-tennis': TableIcon,
  badminton: CourtIcon,
}

/** What matches are played at. */
export const PLACE_LABELS: Record<Sport, { one: string; many: string; count: string; to: string }> =
  {
    'table-tennis': { one: 'Стол', many: 'Столы', count: 'столов', to: 'столу' },
    badminton: { one: 'Площадка', many: 'Площадки', count: 'площадок', to: 'площадке' },
  }
