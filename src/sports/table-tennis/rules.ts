import type { SportRules } from '../rules'

const rules: SportRules = {
  formats: {
    '1x1': ['first-to-two', 'first-to-three', 'two-matches', 'three-matches'],
    '2x2': ['first-to-two', 'first-to-three', 'two-matches', 'three-matches'],
  },
  series: {
    'first-to-two': {
      label: 'До двух побед',
      description: 'Играют, пока кто-то не выиграет два матча. За победу 1 очко, за проигрыш 0.',
      scores: [
        [2, 0],
        [0, 2],
        [2, 1],
        [1, 2],
      ],
    },
    'first-to-three': {
      label: 'До трёх побед',
      description: 'Играют, пока кто-то не выиграет три матча. За победу 1 очко, за проигрыш 0.',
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
      description:
        'Играют ровно два матча. Каждый выигранный даёт 1 очко, всего можно набрать от 0 до 2.',
      scores: [
        [2, 0],
        [0, 2],
        [1, 1],
      ],
    },
    'three-matches': {
      label: 'Три матча',
      description:
        'Играют ровно три матча. Каждый выигранный даёт 1 очко, всего можно набрать от 0 до 3.',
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
