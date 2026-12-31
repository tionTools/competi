import {
  BicepsFlexed,
  createLucideIcon,
  Disc,
  Target,
  TennisBall,
  TreePalm,
  Volleyball,
} from '@lucide/vue'
import type { Component } from 'vue'
import type { Messages } from '@/i18n/messages/ru'

const TILT = 'translate(-1.5 1.5) rotate(45 12 12)'

const Padel = createLucideIcon('padel', [
  [
    'path',
    {
      d: 'M12-1.5a7.5 7.5 0 0 0-7.5 7.5c0 4 3 6 5.5 9h4c2.5-3 5.5-5 5.5-9A7.5 7.5 0 0 0 12-1.5Z',
      transform: TILT,
      key: 'head',
    },
  ],
  ['path', { d: 'M12 15v7', transform: TILT, key: 'handle' }],
  ['path', { d: 'M9 4h.01M15 4h.01M12 6.5h.01M9 9h.01M15 9h.01', transform: TILT, key: 'holes' }],
])

const Pickleball = createLucideIcon('pickleball', [
  ['circle', { cx: '12', cy: '12', r: '10', key: 'ball' }],
  [
    'path',
    { d: 'M12 7h.01M7.5 10h.01M16.5 10h.01M12 12.5h.01M9 16.5h.01M15 16.5h.01', key: 'holes' },
  ],
])

const Squash = createLucideIcon('squash', [
  ['ellipse', { cx: '12', cy: '6', rx: '6.5', ry: '7.5', transform: TILT, key: 'head' }],
  ['path', { d: 'M12 13.5V22.5', transform: TILT, key: 'handle' }],
  ['path', { d: 'M12-1.5v15M5.5 6h13', transform: TILT, key: 'strings' }],
])

const Billiards = createLucideIcon('billiards', [
  ['circle', { cx: '12', cy: '12', r: '10', key: 'ball' }],
  ['circle', { cx: '12', cy: '9.75', r: '1.75', key: 'top' }],
  ['circle', { cx: '12', cy: '14', r: '2.5', key: 'bottom' }],
])

const TableFootball = createLucideIcon('table-football', [
  ['path', { d: 'M2 10h6M16 10h6', key: 'rod' }],
  ['circle', { cx: '12', cy: '4', r: '2', key: 'head' }],
  ['path', { d: 'M8 8h8v5l-2 2v5h-4v-5l-2-2Z', key: 'body' }],
])

/** Their rules already fit, but they can't be chosen yet. */
export const UPCOMING_SPORTS: { id: keyof Messages['upcomingSports']; icon: Component }[] = [
  { id: 'tennis', icon: TennisBall },
  { id: 'padel', icon: Padel },
  { id: 'pickleball', icon: Pickleball },
  { id: 'squash', icon: Squash },
  { id: 'beachTennis', icon: TreePalm },
  { id: 'beachVolleyball', icon: Volleyball },
  { id: 'billiards', icon: Billiards },
  { id: 'tableFootball', icon: TableFootball },
  { id: 'airHockey', icon: Disc },
  { id: 'darts', icon: Target },
  { id: 'armWrestling', icon: BicepsFlexed },
]
