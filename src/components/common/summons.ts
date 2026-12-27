import type { Sport } from '@/types/shared/competition'
import type { Summons } from '@/types/shared/participation'
import { PLACE_LABELS } from './sports'

export function summonsLabel(summons: Summons, sport: Sport) {
  switch (summons.to) {
    case 'referee':
      return 'Подойдите к судье'
    case 'organizers':
      return 'Подойдите к организаторам'
    case 'table':
      return `Подойдите к ${PLACE_LABELS[sport].to} ${summons.table}`
  }
}
