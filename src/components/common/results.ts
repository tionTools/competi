import type { Game, Score } from '@/types/shared/competition'

/** For every side, in order: the score by the opponent's index, the own wins first. */
export function sideScores({ sides, rounds }: Game) {
  const scores = sides.map(() => new Map<number, Score>())
  for (const { sides: pair, score } of rounds.flatMap(({ matches }) => matches)) {
    if (!score) continue
    const [a, b] = pair
    scores[a]?.set(b, score)
    scores[b]?.set(a, [score[1], score[0]])
  }
  return scores
}
