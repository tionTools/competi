import type { SportRules } from '../rules'

const rules: SportRules = {
  formats: {
    '1x1': ['first-to-two', 'first-to-three', 'two-matches', 'three-matches'],
    '2x2': ['first-to-two', 'first-to-three', 'two-matches', 'three-matches'],
  },
  series: {
    'first-to-two': {
      label: 'До двух побед',
      kind: 'wins',
      description: 'Кто первым выиграет два матча, получает 1 очко. За поражение — 0.',
      scores: [
        [2, 0],
        [0, 2],
        [2, 1],
        [1, 2],
      ],
    },
    'first-to-three': {
      label: 'До трёх побед',
      kind: 'wins',
      description: 'Кто первым выиграет три матча, получает 1 очко. За поражение — 0.',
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
      label: 'Два матча',
      kind: 'matches',
      description:
        'Играют ровно два матча. Каждая победа даёт 1 очко. Можно набрать от 0 до 2 очков.',
      scores: [
        [2, 0],
        [0, 2],
        [1, 1],
      ],
    },
    'three-matches': {
      label: 'Три матча',
      kind: 'matches',
      description:
        'Играют ровно три матча. Каждая победа даёт 1 очко. Можно набрать от 0 до 3 очков.',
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
