import { scoreLabel } from '@/components/common/labels'
import { PLACE_LABELS } from '@/components/common/sports'
import type { Sport } from '@/types/shared/competition'
import type { Participation, ParticipantMatch } from '@/types/shared/participation'
import { countMatches, currentMatch, currentStep } from './roadmap'

export interface Status {
  title: string
  text: string
  tone: 'calm' | 'attention' | 'active' | 'done'
}

const waiting = (text: string): Status => ({ title: 'Ожидайте', text, tone: 'calm' })

/** Nobody on the other side has a phone to report from. */
const isReportedByCreator = ({ opponents }: ParticipantMatch) =>
  opponents.every(({ isManual, hasLeft }) => isManual || hasLeft)

function matchStatus(match: ParticipantMatch, sport: Sport): Status {
  const { table, ownReport, opponentReport } = match
  if (table === null) return { title: 'Приготовьтесь', text: 'Скоро ваш матч', tone: 'attention' }
  if (ownReport && opponentReport) {
    return {
      title: 'Счёт не совпал',
      text: `У вас ${scoreLabel(ownReport)}, у соперника ${scoreLabel(opponentReport)}`,
      tone: 'attention',
    }
  }
  if (ownReport) {
    return waiting(
      isReportedByCreator(match)
        ? `Счёт ${scoreLabel(ownReport)} скоро подтвердят`
        : `Ваш счёт ${scoreLabel(ownReport)}. Теперь его введёт соперник`,
    )
  }
  return {
    title: `${PLACE_LABELS[sport].one} ${table}`,
    text: opponentReport
      ? 'Соперник уже ввёл счёт. Введите и вы'
      : 'Играйте. После матча введите счёт',
    tone: 'active',
  }
}

export function participantStatus(participation: Participation): Status {
  const match = currentMatch(participation)
  if (match) return matchStatus(match, participation.sport)

  switch (currentStep(participation)) {
    case 'acceptance':
      return waiting('Скоро вас примут')
    case 'game':
      return waiting('Вас приняли. Скоро вас добавят в игру')
    case 'start':
      return waiting('Игра скоро начнётся')
    case 'played':
      return { title: 'Спасибо за игру!', text: 'Все ваши матчи сыграны', tone: 'done' }
    default: {
      const { played, total } = countMatches(participation)
      return waiting(
        played === 0
          ? 'Мы позовём вас на матч'
          : `Мы позовём вас на матч. Сыграно ${played} из ${total}`,
      )
    }
  }
}
