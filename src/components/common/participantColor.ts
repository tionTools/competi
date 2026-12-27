import { BADGE_COLORS } from '@/components/ui/badge'

/** From the number, so a participant has the same colour everywhere. */
export const participantColor = (number: string) =>
  BADGE_COLORS[Number(number) % BADGE_COLORS.length]
