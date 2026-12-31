import type { SportRules } from '../rules'

const rules: SportRules = {
  formats: {
    '1x1': ['first-to-two', 'first-to-three', 'two-matches', 'three-matches'],
    '2x2': ['first-to-two', 'first-to-three', 'two-matches', 'three-matches'],
  },
  series: {
    'first-to-two': {
      texts: 'series.first-to-two',
      kind: 'wins',
      scores: [
        [2, 0],
        [0, 2],
        [2, 1],
        [1, 2],
      ],
    },
    'first-to-three': {
      texts: 'series.first-to-three',
      kind: 'wins',
      scores: [
        [3, 0],
        [0, 3],
        [3, 1],
        [1, 3],
        [3, 2],
        [2, 3],
      ],
    },
    'two-matches': {
      texts: 'series.two-matches',
      kind: 'matches',
      scores: [
        [2, 0],
        [0, 2],
        [1, 1],
      ],
    },
    'three-matches': {
      texts: 'series.three-matches',
      kind: 'matches',
      scores: [
        [3, 0],
        [0, 3],
        [2, 1],
        [1, 2],
      ],
    },
  },
}

export default rules
