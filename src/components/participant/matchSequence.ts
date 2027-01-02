import { sideMatchesOf, type SideMatch } from '@/components/common/sideMatches'
import type { Game } from '@/types/shared/competition'
import type { Participation } from '@/types/shared/participation'
import type { DialState } from './MatchDial.vue'
import { currentMatch, currentStep } from './roadmap'

export interface SequencedMatch extends SideMatch {
  game: Game
}

/**
 * All the participant's matches, game by game, so that their numbers don't change when one of the games starts. In a
 * game: those over, the one being played, those to come.
 */
export const matchSequence = ({ games, number }: Participation): SequencedMatch[] =>
  games.flatMap((game) => {
    const side = game.sides.findIndex((members) => members.includes(number))
    const matches = sideMatchesOf(game, side).map((match) => ({ ...match, game }))
    return [...matches.filter(({ score }) => score), ...matches.filter(({ score }) => !score)]
  })

/** The match the current status is about: a game that has started goes before one still waiting. */
export function activeIndex(matches: SequencedMatch[]) {
  const wanted = [
    matches.findIndex(({ score, table }) => !score && table !== null),
    matches.findIndex(({ score, game }) => !score && game.isStarted),
    matches.findIndex(({ score }) => !score),
  ]
  return wanted.find((index) => index >= 0) ?? matches.length - 1
}

/** What the circle and the cards go through: `all` sums up the games, so a single game has none. */
export type Step<Match extends SequencedMatch = SequencedMatch> =
  | { kind: 'match'; match: Match }
  | { kind: 'game'; game: Game }
  | { kind: 'all' }

/** After the matches of each game comes its result. */
export function stepsOf<Match extends SequencedMatch>(matches: Match[]): Step<Match>[] {
  const steps = matches.flatMap((match, position): Step<Match>[] => {
    const isLast = matches[position + 1]?.game.id !== match.game.id
    return [
      { kind: 'match', match },
      ...(isLast ? [{ kind: 'game' as const, game: match.game }] : []),
    ]
  })
  const games = new Set(matches.map(({ game }) => game.id))
  return games.size > 1 ? [...steps, { kind: 'all' }] : steps
}

export function dialState(participation: Participation): DialState {
  const match = currentMatch(participation)
  if (match?.opponentReport) return 'asking'
  if (match?.ownReport) return 'waiting'
  if (match) return 'playing'
  return currentStep(participation) === 'played' ? 'over' : 'resting'
}
