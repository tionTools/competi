import type { Meta, StoryObj } from '@storybook/vue3-vite'
import { useArgs } from 'storybook/preview-api'
import { computed, ref } from 'vue'
import CardSlider from '@/components/participant/CardSlider.vue'
import GameLine from '@/components/participant/GameLine.vue'
import { gameStatus } from '@/components/participant/status'
import StatusCard from '@/components/participant/StatusCard.vue'
import MatchDial from '@/components/participant/MatchDial.vue'
import MatchProgress from '@/components/participant/MatchProgress.vue'
import MatchList from '@/components/participant/game/MatchList.vue'
import { standingsOf } from '@/components/participant/game/standings'
import CurrentStatus from '@/components/participant/CurrentStatus.vue'
import SportRulesProvider from '@/components/common/SportRulesProvider.vue'
import { sideMatchesOf } from '@/components/common/sideMatches'
import { useParticipantStore } from '@/stores/participant'
import type { Game, Match, Score } from '@/types/shared/competition'
import type { ParticipantMatch, Participation } from '@/types/shared/participation'
import { anna, boris, byNumber, dina, game, gone, longNames, match } from './data'

const own = anna
const score: Score = [2, 1]

const played = match({ id: 'played', sides: [0, 1], score })
const lost = match({ id: 'lost', sides: [2, 0], score: [2, 0] })
const now = match({ id: 'now', sides: [0, 3], table: 5 })
const ahead = match({ id: 'ahead', sides: [4, 0] })

const singles: Game = {
  ...game,
  tables: [1, 2, 5],
  sides: [['1'], ['2'], ['3'], ['6'], ['15']],
  rounds: [played, lost, now, ahead].map((one) => ({ matches: [one] })),
  results: Array.from({ length: 5 }, () => ({ points: 0, place: null })),
}

const over: Game = {
  ...singles,
  rounds: [played, lost, { ...now, table: null, score }, { ...ahead, score }].map((one) => ({
    matches: [one],
  })),
}

const participation = (rest: Partial<Participation> = {}): Participation => ({
  competition: '1234',
  competitionName: 'Кубок двора',
  startTime: '18:30',
  sport: 'table-tennis',
  number: own.number,
  name: own.name,
  isConfirmed: true,
  hasNotifications: true,
  summons: null,
  progress: 'playing',
  matches: [],
  games: [singles],
  participants: [...byNumber.values()],
  gameFormats: [{ id: singles.id, format: singles.format }],
  ...rest,
})

const current = (rest: Partial<ParticipantMatch> = {}) =>
  participation({
    matches: [
      {
        game: singles.id,
        match: now.id,
        series: singles.series,
        table: 5,
        own: [own],
        opponents: [dina],
        ownReport: null,
        opponentReport: null,
        ...rest,
      },
    ],
  })

const STATES: { label: string; game?: string; participation: Participation }[] = [
  {
    label: 'Игра ещё не началась',
    participation: participation({
      progress: 'not-started',
      games: [{ ...singles, isStarted: false, rounds: [] }],
    }),
  },
  { label: 'Отдых между матчами', participation: participation() },
  { label: 'Вызвали к столу', participation: current() },
  {
    label: 'Парная игра, самые длинные имена',
    game: 'Игра 2×2',
    participation: current({ own: [own, longNames[0]], opponents: [longNames[1], longNames[2]] }),
  },
  { label: 'Соперник уже ввёл счёт', participation: current({ opponentReport: score }) },
  { label: 'Счёт введён, ждём соперника', participation: current({ ownReport: score }) },
  {
    label: 'Счёт введён, подтвердит организатор',
    participation: current({ ownReport: score, opponents: [boris] }),
  },
  { label: 'Счёт не совпал', participation: current({ ownReport: score, opponentReport: [2, 0] }) },
  {
    label: 'Все матчи сыграны',
    participation: participation({ progress: 'over', games: [over] }),
  },
]

export default { title: 'Участник/Карточки матчей сейчас в приложении' } satisfies Meta

/** As wide as on a phone of 390px, in one row to compare their heights. */
export const All: StoryObj = {
  name: 'Все карточки рядом',
  parameters: { isWide: true },
  globals: { viewport: { value: 'full' } },
  render: () => ({
    components: { CurrentStatus, SportRulesProvider },
    setup() {
      // The card finds the participant's partners by leaving out the one the store knows.
      useParticipantStore().participation = participation()
      return { STATES, labelsOf: (game = 'Игра 1×1') => new Map([[singles.id, game]]) }
    },
    template: `
      <SportRulesProvider sport="table-tennis">
        <div class="flex items-start gap-5">
          <section v-for="{ label, game, participation } in STATES" :key="label" class="grid w-87.5 gap-2">
            <h2 class="text-muted-foreground">{{ label }}</h2>
            <CurrentStatus :participation="participation" :game-labels="labelsOf(game)" />
          </section>
        </div>
      </SportRulesProvider>
    `,
  }),
}

/** Of a match to two wins, the participant's own side first. */
const SCORES: Record<string, Score | null> = {
  'Не введён': null,
  '2:0': [2, 0],
  '2:1': [2, 1],
  '1:2': [1, 2],
  '0:2': [0, 2],
}
const scoreControl = { control: 'inline-radio', options: Object.keys(SCORES) } as const

type Outcome = Pick<Match, 'isForfeit'> & { score: Score }

/** The participant's own side first. */
const OUTCOMES = {
  won: { score: [2, 1], isForfeit: false },
  lost: { score: [0, 2], isForfeit: false },
  forfeitWin: { score: [2, 0], isForfeit: true },
  forfeitLoss: { score: [0, 2], isForfeit: true },
  notPlayed: { score: [0, 0], isForfeit: true },
} satisfies Record<string, Outcome>

const PAST = {
  'Все победы': ['won'],
  'Все поражения': ['lost'],
  Вперемешку: ['won', 'lost', 'forfeitWin', 'forfeitLoss', 'notPlayed'],
  'Не было соперника': ['forfeitWin'],
  'Не было участника': ['forfeitLoss'],
  'Не было обоих': ['notPlayed'],
} satisfies Record<string, (keyof typeof OUTCOMES)[]>

const STAGES = [
  'Заявка отправлена',
  'Принят, ещё не в игре',
  'Игры не начались',
  'Началась только первая',
  'Началась только вторая',
  'Все игры начались',
] as const

interface MatchArgs {
  stage: (typeof STAGES)[number]
  hasNotifications: boolean
  total: number
  number: number
  firstGame: number
  past: keyof typeof PAST
  isFirstOver: boolean
  firstPlace: number
  isLastOver: boolean
  lastPlace: number
  isPair: boolean
  table: number
  ownScore: string
  opponentScore: string
  hasPhone: boolean
  hasLongNames: boolean
}

const FIRST_GAME = 'first'

const within = (value: number, max: number) => Math.min(Math.max(Math.round(value) || 1, 1), max)

/** How many of the matches are in the first game: none when there is only one game. */
function splitOf({ total, firstGame }: MatchArgs) {
  return firstGame > 0 && firstGame < within(total, 30) ? Math.round(firstGame) : 0
}

/** As the server would have it: the same score from both sides ends the match, and the next one waits for a table. */
function playedBy(args: MatchArgs): Participation {
  if (args.stage === 'Заявка отправлена' || args.stage === 'Принят, ещё не в игре') {
    return participation({
      isConfirmed: args.stage !== 'Заявка отправлена',
      hasNotifications: args.hasNotifications,
      progress: 'not-started',
      games: [],
      gameFormats: [],
    })
  }

  const total = within(args.total, 30)
  const split = splitOf(args)
  const isFirstStarted =
    args.stage === 'Все игры начались' || args.stage === 'Началась только первая'
  // The only game is the first one.
  const isLastStarted =
    args.stage === 'Все игры начались' ||
    args.stage === (split ? 'Началась только вторая' : 'Началась только первая')
  /** The matches of the games that have started. */
  const from = isFirstStarted ? 0 : split
  const to = isLastStarted ? total : split
  const isStarted = isFirstStarted || isLastStarted

  const opponentScore = args.hasPhone ? args.opponentScore : 'Не введён'
  const ownReport = SCORES[args.ownScore] ?? null
  const isFinished = !!ownReport && args.ownScore === opponentScore
  const isPlaying = isStarted && !isFinished
  const now = Math.max(within(args.number, to) - 1, from)
  const isOver = isStarted && isFinished && now === to - 1

  const [partner, ...others] = args.hasLongNames ? longNames : [boris, dina, gone]
  const pair = args.isPair ? [own, partner] : [own]
  const opponents = others
    .slice(0, args.isPair ? 2 : 1)
    .map((one) => ({ ...one, hasLeft: false, isManual: !args.hasPhone }))

  function outcomeAt(index: number) {
    if (!isStarted || index < from || index >= to) return null
    if (index === now)
      return isFinished && ownReport ? { score: ownReport, isForfeit: false } : null
    const outcomes = PAST[args.past]
    return index < now ? OUTCOMES[outcomes[index % outcomes.length]!] : null
  }

  const ownGame = (
    id: string,
    [start, end]: [number, number],
    { isStarted, isOver, place }: { isStarted: boolean; isOver: boolean; place: number },
  ): Game => ({
    ...singles,
    id,
    isStarted,
    sides: [pair, opponents, [{ number: '99' }]].map((side) => side.map((one) => one.number)),
    rounds: [
      ...Array.from({ length: end - start }, (_, index) =>
        match({
          id: `m${start + index}`,
          sides: [0, 1],
          score: null,
          ...outcomeAt(start + index),
          table: isPlaying && start + index === now ? args.table : null,
        }),
      ),
      // Somebody else's: until it is over, the places aren't final.
      match({ id: `${id}-others`, sides: [1, 2], score: isOver ? score : null }),
    ].map((one) => ({ matches: [one] })),
    results: [
      { points: 3, place },
      { points: 1, place: place + 1 },
      { points: 0, place: place + 2 },
    ],
  })

  return {
    ...(isPlaying
      ? current({
          game: now < split ? FIRST_GAME : singles.id,
          match: `m${now}`,
          table: args.table,
          own: pair,
          opponents,
          ownReport,
          opponentReport: SCORES[opponentScore] ?? null,
        })
      : participation()),
    hasNotifications: args.hasNotifications,
    games: [
      ...(split
        ? [
            ownGame(FIRST_GAME, [0, split], {
              isStarted: isFirstStarted,
              isOver: args.isFirstOver,
              place: args.firstPlace,
            }),
          ]
        : []),
      ownGame(singles.id, [split, total], {
        isStarted: isLastStarted,
        isOver: args.isLastOver,
        place: args.lastPlace,
      }),
    ],
    gameFormats: [...(split ? [FIRST_GAME] : []), singles.id].map((id) => ({
      id,
      format: args.isPair ? '2x2' : '1x1',
    })),
    participants: [...pair, ...opponents],
    progress: !isStarted ? 'not-started' : isOver ? 'over' : 'playing',
  }
}

const GAMES = { table: { category: 'Игры' } }
const NOW = { table: { category: 'Текущий матч' } }
const ENDS = { table: { category: 'Сыгранное' } }

export const Controlled: StoryObj<MatchArgs> = {
  name: 'Карточка текущего матча: управление',
  args: {
    stage: 'Все игры начались',
    total: 5,
    firstGame: 2,
    isPair: false,
    hasNotifications: true,
    number: 3,
    table: 5,
    ownScore: 'Не введён',
    opponentScore: 'Не введён',
    hasPhone: true,
    hasLongNames: false,
    past: 'Все победы',
    isFirstOver: true,
    firstPlace: 1,
    isLastOver: true,
    lastPlace: 2,
  },
  argTypes: {
    stage: { name: 'Этап', control: 'select', options: STAGES, ...GAMES },
    total: { name: 'Всего матчей', control: { type: 'number', min: 1, max: 30 }, ...GAMES },
    firstGame: {
      name: 'Из них в первой игре (0 — игра одна)',
      control: { type: 'number', min: 0, max: 29 },
      ...GAMES,
    },
    isPair: {
      name: 'Игра',
      control: { type: 'inline-radio', labels: { false: 'Одиночная', true: 'Парная' } },
      options: [false, true],
      ...GAMES,
    },
    hasNotifications: { name: 'Уведомления включены', control: 'boolean', ...GAMES },
    number: { name: 'Текущий матч', control: { type: 'number', min: 1, max: 30 }, ...NOW },
    table: { name: 'Стол', control: { type: 'number', min: 1, max: 99 }, ...NOW },
    ownScore: { name: 'Ваш счёт (вы : соперник)', ...scoreControl, ...NOW },
    opponentScore: {
      name: 'Счёт от соперника (вы : соперник)',
      if: { arg: 'hasPhone' },
      ...scoreControl,
      ...NOW,
    },
    hasPhone: { name: 'Соперник с телефоном', control: 'boolean', ...NOW },
    hasLongNames: { name: 'Самые длинные имена', control: 'boolean', ...NOW },
    past: { name: 'Прошлые матчи', control: 'select', options: Object.keys(PAST), ...ENDS },
    isFirstOver: {
      name: 'Первая игра: остальные доиграли',
      control: 'boolean',
      if: { arg: 'firstGame', neq: 0 },
      ...ENDS,
    },
    firstPlace: {
      name: 'Первая игра: место',
      control: { type: 'number', min: 1, max: 20 },
      if: { arg: 'firstGame', neq: 0 },
      ...ENDS,
    },
    isLastOver: {
      name: 'Последняя (или единственная) игра: остальные доиграли',
      control: 'boolean',
      ...ENDS,
    },
    lastPlace: {
      name: 'Последняя (или единственная) игра: место',
      control: { type: 'number', min: 1, max: 20 },
      ...ENDS,
    },
  },
  parameters: { controls: { disable: false } },
  render: (args) => {
    const [, updateArgs] = useArgs<MatchArgs>()
    return {
      components: { MatchProgress, SportRulesProvider },
      setup() {
        const participantStore = useParticipantStore()
        participantStore.participation = participation()
        // The card's own button moves the control too.
        participantStore.reportScore = async ({ score }) =>
          updateArgs({ ownScore: score.join(':') })
        return {
          participation: computed(() => playedBy(args)),
          labels: computed(() => {
            const label = args.isPair ? 'Игра 2×2' : 'Игра 1×1'
            return new Map([
              [FIRST_GAME, label],
              [singles.id, splitOf(args) ? `${label} (2)` : label],
            ])
          }),
        }
      },
      template: `
        <SportRulesProvider sport="table-tennis">
          <MatchProgress :participation="participation" :game-labels="labels" />
        </SportRulesProvider>
      `,
    }
  },
}

interface ResultArgs {
  place: number
  wins: number
  total: number
  isOver: boolean
  isPair: boolean
}

/** With several games, each has such a card after its matches. */
export const GameResult: StoryObj<ResultArgs> = {
  name: 'Карточка итогов игры: управление',
  args: { place: 1, wins: 3, total: 4, isOver: true, isPair: false },
  argTypes: {
    isOver: { name: 'Сыграли все', control: 'boolean' },
    place: { name: 'Место в игре', control: { type: 'number', min: 1, max: 20 } },
    wins: { name: 'Побед', control: { type: 'number', min: 0, max: 30 } },
    total: { name: 'Матчей участника', control: { type: 'number', min: 1, max: 30 } },
    isPair: {
      name: 'Игра',
      control: { type: 'inline-radio', labels: { false: 'Одиночная', true: 'Парная' } },
      options: [false, true],
    },
  },
  parameters: { controls: { disable: false } },
  render: (args) => ({
    components: { GameLine, SportRulesProvider, StatusCard },
    setup() {
      const status = computed(() =>
        gameStatus(
          {
            ...singles,
            rounds: Array.from({ length: within(args.total, 30) }, (_, index) => ({
              matches: [
                match({
                  id: `r${index}`,
                  sides: [0, 1],
                  score: !args.isOver ? null : index < args.wins ? [2, 0] : [0, 2],
                }),
              ],
            })),
            results: [{ points: 1, place: within(args.place, 20) }],
          },
          own.number,
        ),
      )
      return { args, status, series: singles.series }
    },
    template: `
      <SportRulesProvider sport="table-tennis">
        <StatusCard :status="status">
          <template #overline><GameLine :label="args.isPair ? 'Игра 2×2' : 'Игра 1×1'" :series="series" /></template>
        </StatusCard>
      </SportRulesProvider>
    `,
  }),
}

const ownList = {
  matches: sideMatchesOf(singles, 0),
  standing: standingsOf(singles, own.number).find(({ isOwn }) => isOwn),
  membersOf: (side: number) =>
    singles.sides[side]?.flatMap((number) => byNumber.get(number) ?? []) ?? [],
}

/** Of very different heights, next to each other. */
const SLIDES = [
  'Парная игра, самые длинные имена',
  'Отдых между матчами',
  'Вызвали к столу',
  'Счёт не совпал',
]

export const Fitted: StoryObj<{ isFitted: boolean }> = {
  name: 'Слайдер: высота под карточку',
  args: { isFitted: true },
  argTypes: { isFitted: { name: 'Подстраивать высоту', control: 'boolean' } },
  parameters: { controls: { disable: false } },
  render: (args) => ({
    components: { CardSlider, CurrentStatus, MatchDial, MatchList, SportRulesProvider },
    setup() {
      useParticipantStore().participation = participation()
      const slides = SLIDES.flatMap((wanted) => STATES.find(({ label }) => label === wanted) ?? [])
      return {
        ...ownList,
        args,
        index: ref(1),
        slides,
        dial: slides.map(({ label }) => ({ id: label })),
        labelsOf: (game = 'Игра 1×1') => new Map([[singles.id, game]]),
      }
    },
    template: `
      <SportRulesProvider sport="table-tennis">
        <MatchDial v-model="index" :steps="dial" :current="1" state="resting" />
        <CardSlider v-model="index" :count="slides.length" :is-fitted="args.isFitted">
          <CurrentStatus
            v-for="{ label, game, participation } in slides"
            :key="label"
            class="w-full shrink-0 snap-center"
            :participation="participation"
            :game-labels="labelsOf(game)"
          />
        </CardSlider>
        <MatchList :matches="matches" :standing="standing" sport="table-tennis" :is-pair="false" :members-of="membersOf" />
      </SportRulesProvider>
    `,
  }),
}

export const Own: StoryObj = {
  name: 'Список «Мои матчи»',
  render: () => ({
    components: { MatchList },
    setup: () => ({ ...ownList }),
    template:
      '<MatchList :matches="matches" :standing="standing" sport="table-tennis" :is-pair="false" :members-of="membersOf" />',
  }),
}
