import { scoreLabel } from '@/components/common/labels'
import { PLACE_LABELS } from '@/components/common/sports'
import type { Score, Sport } from '@/types/shared/competition'
import type { Participation, ParticipantMatch, Summons } from '@/types/shared/participation'
import { countMatches, currentMatch, currentStep } from './roadmap'

export type Tone = 'calm' | 'ready' | 'active' | 'alert' | 'done'

/** What the character is doing: src/assets/player/. */
export type Pose = 'call' | 'cup' | 'ready' | 'rest' | 'run' | 'score'

export interface Status {
  title: string
  /** The shorter the title, the larger: `xl` is for the table's number, `xs` for words of 13 letters and more. */
  size: 'xs' | 'sm' | 'md' | 'lg' | 'xl'
  text: string
  tone: Tone
  pose: Pose
  /** A few words above the title. */
  overline?: string
  /** The participant's own and the opponent's, when they differ. */
  reports?: [Score, Score]
}

/** Nobody on the other side has a phone to report from. */
const isReportedByCreator = ({ opponents }: ParticipantMatch) =>
  opponents.every(({ isManual, hasLeft }) => isManual || hasLeft)

function matchStatus(match: ParticipantMatch, sport: Sport): Status {
  const { table, ownReport, opponentReport } = match
  if (table === null) {
    return {
      title: 'Приготовьтесь!',
      size: 'xs',
      text: 'Скоро ваш матч. Оставайтесь рядом.',
      tone: 'ready',
      pose: 'ready',
    }
  }
  if (ownReport && opponentReport) {
    return {
      title: 'Счёт не совпал',
      size: 'md',
      text: 'Сверьте результат с соперником.',
      tone: 'alert',
      pose: 'score',
      reports: [ownReport, opponentReport],
    }
  }
  if (ownReport) {
    return {
      title: `Счёт ${scoreLabel(ownReport)}`,
      size: 'lg',
      text: isReportedByCreator(match)
        ? 'Счёт подтвердит организатор.'
        : 'Вы ввели счёт. Теперь очередь соперника.',
      tone: 'calm',
      pose: 'score',
    }
  }
  const title = `${PLACE_LABELS[sport].one} ${table}`
  return {
    title,
    size: title.length > 7 ? 'sm' : 'xl',
    text: opponentReport
      ? 'Соперник уже ввёл счёт. Введите свой.'
      : 'Пора играть! После матча введите счёт.',
    tone: 'active',
    pose: opponentReport ? 'score' : 'run',
  }
}

function stepStatus(participation: Participation): Status {
  switch (currentStep(participation)) {
    case 'acceptance':
      return {
        title: 'Заявка отправлена',
        size: 'sm',
        text: 'Организатор проверит заявку. Пока можно размяться.',
        tone: 'calm',
        pose: 'score',
      }
    case 'game':
      return {
        title: 'Вас приняли!',
        size: 'md',
        text: 'Теперь организатор добавит вас в игру.',
        tone: 'done',
        pose: 'call',
      }
    case 'start':
      return {
        title: 'Вы в игре!',
        size: 'md',
        text:
          countMatches(participation).total > 0
            ? 'Вас добавили в новую игру. Ждём старта.'
            : 'Ждём старта. Разминка ещё никому не мешала.',
        tone: 'calm',
        pose: 'ready',
      }
    case 'played':
      return {
        title: 'Все матчи сыграны!',
        size: 'sm',
        text: 'Спасибо за игру! Пока турнир идёт, можно заглянуть в таблицу.',
        tone: 'done',
        pose: 'cup',
      }
    default:
      return {
        title: 'Можно отойти',
        size: 'lg',
        text: participation.hasNotifications
          ? 'Сейчас играют другие. Держите телефон под рукой — мы вас позовём.'
          : 'Сейчас играют другие. Следите за этой страницей, чтобы не пропустить матч.',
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
  return isPlaying ? { ...status, overline: `Сыграно ${played} из ${total}` } : status
}

/** Stands in front of the participant's own status until they say they have seen it. */
export function summonsStatus(summons: Summons, sport: Sport): Status {
  const call = {
    overline: 'Личный вызов',
    text: 'Вас зовут. Подойдите сейчас.',
    tone: 'ready',
    pose: 'call',
  } as const
  switch (summons.to) {
    case 'referee':
      return { ...call, title: 'К судье!', size: 'lg' }
    case 'organizers':
      return { ...call, title: 'К организаторам!', size: 'xs' }
    case 'table':
      return { ...call, title: `К ${PLACE_LABELS[sport].to} ${summons.table}!`, size: 'sm' }
  }
}
