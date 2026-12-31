import { scoreLabel } from '@/components/common/labels'
import { i18n } from '@/i18n'
import type { Score, Sport } from '@/types/shared/competition'
import type { Participation, ParticipantMatch, Summons } from '@/types/shared/participation'
import { countMatches, currentMatch, currentStep } from './roadmap'

const { t } = i18n.global

export type Tone = 'calm' | 'ready' | 'active' | 'alert' | 'done'

/** What the character is doing: src/assets/player/. */
export type Pose = 'call' | 'cup' | 'ready' | 'rest' | 'run' | 'score'

export interface Status {
  title: string
  /** `xl` is for the table's number. Made smaller when a word of the title is too long for it. */
  size: 'xs' | 'sm' | 'md' | 'lg' | 'xl'
  text: string
  tone: Tone
  pose: Pose
  /** A few words above the title. */
  overline?: string
  /** The participant's own and the opponent's, when they differ. */
  reports?: [Score, Score]
}

/** The longest word each size has room for, in letters. */
const ROOM: [Status['size'], number][] = [
  ['xl', 8],
  ['lg', 7],
  ['md', 8],
  ['sm', 12],
  ['xs', Infinity],
]

/** In letters of the Latin width: a Chinese character is as wide as two. */
const widthOf = (text: string) => text.replace(/[\u3000-\u9fff\uff00-\uffef]/g, 'xx').length

/** The table and its number stay on one line. */
function placeSize(title: string): Status['size'] {
  const width = widthOf(title)
  return width > 8 ? 'sm' : width > 7 ? 'lg' : 'xl'
}

/** The first size, from the wanted one down, that the longest word fits in. */
function fittingSize({ title, size }: Status) {
  const longest = Math.max(...title.split(' ').map(widthOf))
  const wanted = ROOM.findIndex(([name]) => name === size)
  return ROOM.slice(wanted).find(([, room]) => longest <= room)?.[0] ?? 'xs'
}

/** Nobody on the other side has a phone to report from. */
const isReportedByCreator = ({ opponents }: ParticipantMatch) =>
  opponents.every(({ isManual, hasLeft }) => isManual || hasLeft)

function matchStatus(match: ParticipantMatch, sport: Sport): Status {
  const { table, ownReport, opponentReport } = match
  if (table === null) {
    return {
      title: t('status.prepare'),
      size: 'lg',
      text: t('status.prepareText'),
      tone: 'ready',
      pose: 'ready',
    }
  }
  if (ownReport && opponentReport) {
    return {
      title: t('status.disputed'),
      size: 'md',
      text: t('status.disputedText'),
      tone: 'alert',
      pose: 'score',
      reports: [ownReport, opponentReport],
    }
  }
  if (ownReport) {
    return {
      title: t('status.reported', { score: scoreLabel(ownReport) }),
      size: 'lg',
      text: isReportedByCreator(match) ? t('status.reportedToOrganizer') : t('status.reportedText'),
      tone: 'calm',
      pose: 'score',
    }
  }
  const title = t(`places.${sport}.numbered`, { table })
  return {
    title,
    size: placeSize(title),
    text: opponentReport ? t('status.opponentReported') : t('status.play'),
    tone: 'active',
    pose: opponentReport ? 'score' : 'run',
  }
}

function stepStatus(participation: Participation): Status {
  switch (currentStep(participation)) {
    case 'acceptance':
      return {
        title: t('status.requested'),
        size: 'sm',
        text: t('status.requestedText'),
        tone: 'calm',
        pose: 'score',
      }
    case 'game':
      return {
        title: t('status.accepted'),
        size: 'md',
        text: t('status.acceptedText'),
        tone: 'done',
        pose: 'call',
      }
    case 'start':
      return {
        title: t('status.inGame'),
        size: 'md',
        text:
          countMatches(participation).total > 0
            ? t('status.inNewGameText')
            : t('status.inGameText'),
        tone: 'calm',
        pose: 'ready',
      }
    case 'played':
      return {
        title: t('status.played'),
        size: 'sm',
        text: participation.games.length > 1 ? t('status.playedManyText') : t('status.playedText'),
        tone: 'done',
        pose: 'cup',
      }
    default:
      return {
        title: t('status.rest'),
        size: 'lg',
        text: participation.hasNotifications ? t('status.restCallText') : t('status.restText'),
        tone: 'calm',
        pose: 'rest',
      }
  }
}

export function participantStatus(participation: Participation): Status {
  const match = currentMatch(participation)
  const status = match ? matchStatus(match, participation.sport) : stepStatus(participation)
  const { played, total } = countMatches(participation)
  const isPlaying = total > 0 && currentStep(participation) !== 'start'
  return {
    ...status,
    size: fittingSize(status),
    overline: isPlaying ? t('game.played', { count: played, total }) : undefined,
  }
}

/** What the creator asks for, as short as the statuses. */
export function summonsTitle(summons: Summons, sport: Sport) {
  switch (summons.to) {
    case 'referee':
      return t('status.toReferee')
    case 'organizers':
      return t('status.toOrganizers')
    case 'table':
      return t(`places.${sport}.callTo`, { table: summons.table })
  }
}
