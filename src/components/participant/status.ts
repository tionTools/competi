import { gameLabels } from '@/components/common/gameFormats'
import { scoreLabel } from '@/components/common/labels'
import { outcomeOf, sideMatchesOf } from '@/components/common/sideMatches'
import { i18n } from '@/i18n'
import type { Game, Score, Sport } from '@/types/shared/competition'
import type { Participation, ParticipantMatch, Summons } from '@/types/shared/participation'
import { gameEndOf, placeText } from './gameEnd'
import { countMatches, currentMatch, currentStep } from './roadmap'

const { t } = i18n.global

export type Tone = 'calm' | 'ready' | 'active' | 'alert' | 'done' | 'finale'

/** What the character is doing: src/assets/player/. */
export type Pose = 'call' | 'cup' | 'ready' | 'rest' | 'run' | 'score'

export interface Status {
  title: string
  /** `xl` is for the table's number. Made smaller when a word of the title is too long for it. */
  size: 'xs' | 'sm' | 'md' | 'lg' | 'xl'
  /** None when the colour and the button say it all. */
  text?: string
  tone: Tone
  pose: Pose
  /** A few words above the title. With a match, its game is there instead: `CurrentStatus.vue`. */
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
  const longest = Math.max(...title.split(/\s/).map(widthOf))
  const wanted = ROOM.findIndex(([name]) => name === size)
  return ROOM.slice(wanted).find(([, room]) => longest <= room)?.[0] ?? 'xs'
}

/** Nobody on the other side has a phone to report from. */
export const isReportedByCreator = ({ opponents }: ParticipantMatch) =>
  opponents.every(({ isManual, hasLeft }) => isManual || hasLeft)

function matchStatus(match: ParticipantMatch, sport: Sport): Status {
  const { table, ownReport, opponentReport } = match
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
      tone: 'active',
      pose: 'score',
    }
  }
  // The opponent has finished playing: the table no longer matters.
  if (opponentReport) {
    return {
      title: t('status.enterScore'),
      size: 'md',
      tone: 'active',
      pose: 'score',
    }
  }
  const title = t(`places.${sport}.numbered`, { table })
  return {
    title,
    size: placeSize(title),
    tone: 'active',
    pose: 'run',
  }
}

/** The places in the games that are over for everyone: until then they can still change. */
function playedText({ games, gameFormats, number }: Participation) {
  const ends = games.flatMap((game) => gameEndOf(game, number) ?? [])
  if (ends.length === 0) {
    return t(games.length > 1 ? 'status.playedManyText' : 'status.playedText')
  }
  if (games.length === 1) return ends.map(placeText).join()
  const labels = gameLabels(gameFormats)
  return ends
    .map(({ game, place }) => t('gameEnd.summary', { game: labels.get(game.id), place }))
    .join('\n')
}

/** Of a game that has not started yet. */
export const startStatus = ({ games }: Participation): Status => ({
  title: t('status.inGame'),
  size: 'md',
  text: games.some(({ isStarted }) => isStarted)
    ? t('status.inNewGameText')
    : t('status.inGameText'),
  tone: 'ready',
  pose: 'ready',
})

/** Green for the first place; with several games, the blue is for the results of them all. */
export function gameStatus(game: Game, number: string): Status {
  const end = gameEndOf(game, number)
  if (!end) return aheadStatus('game')
  const side = game.sides.findIndex((members) => members.includes(number))
  const matches = sideMatchesOf(game, side)
  const wins = matches.filter(
    ({ score, isForfeit }) => score && outcomeOf({ score, isForfeit }).isWon,
  )
  const status: Status = {
    title: t(end.isWon ? 'gameEnd.won' : 'gameEnd.over'),
    size: 'md',
    text: `${placeText(end)}\n${t('gameEnd.wins', { count: wins.length, total: matches.length })}`,
    tone: end.isWon ? 'done' : 'calm',
    pose: end.isWon ? 'cup' : 'rest',
  }
  return { ...status, size: fittingSize(status) }
}

/** Of results that aren't known yet: of one game or of them all. */
export function aheadStatus(kind: 'game' | 'all'): Status {
  const status: Status = {
    title: t(`gameEnd.${kind}Ahead`),
    size: 'md',
    text: t(`gameEnd.${kind}AheadText`),
    tone: 'calm',
    pose: 'score',
  }
  return { ...status, size: fittingSize(status) }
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
      return startStatus(participation)
    case 'played':
      return {
        title: t('status.played'),
        size: 'sm',
        text: playedText(participation),
        tone: 'finale',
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
    overline: isPlaying && !match ? t('game.played', { count: played, total }) : undefined,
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
