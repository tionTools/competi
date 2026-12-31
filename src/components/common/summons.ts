import { i18n } from '@/i18n'
import type { Sport } from '@/types/shared/competition'
import type { Summons } from '@/types/shared/participation'

export function summonsLabel(summons: Summons, sport: Sport) {
  const { t } = i18n.global
  switch (summons.to) {
    case 'referee':
      return t('summon.referee')
    case 'organizers':
      return t('summon.organizers')
    case 'table':
      return t(`places.${sport}.summonTo`, { table: summons.table })
  }
}
