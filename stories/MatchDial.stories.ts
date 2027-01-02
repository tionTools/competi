import type { Meta, StoryObj } from '@storybook/vue3-vite'
import { ref, watch } from 'vue'
import { Button } from '@/components/ui/button'
import MatchDial, { type DialStep, type DialState } from '@/components/participant/MatchDial.vue'

interface Args {
  matches: DialStep[]
  current: number
  state: DialState
  shown: number
}

const matches = (count: number) =>
  Array.from({ length: count }, (_, index) => ({ id: `match-${index + 1}` }))

/** As if every third one before the active match were lost. */
const withResults = (list: DialStep[], played: number): DialStep[] =>
  list.map((one, index) =>
    index < played ? { result: index % 3 === 1 ? 'lost' : 'won', ...one } : one,
  )

export default {
  title: 'Участник/Круг с номером матча',
  args: { state: 'playing' },
  parameters: { controls: { disable: false } },
  argTypes: {
    matches: { name: 'Матчи', control: 'object' },
    current: { name: 'Активный матч', control: { type: 'number', min: 1 } },
    state: {
      name: 'Активный матч сейчас',
      control: {
        type: 'inline-radio',
        labels: {
          playing: 'Играется',
          asking: 'Ждёт действия',
          waiting: 'Ждёт соперника',
          resting: 'Ждёт стола',
          over: 'Завершён',
        },
      },
      options: ['playing', 'asking', 'waiting', 'resting', 'over'],
    },
    shown: { name: 'Показан матч', control: { type: 'number', min: 1 } },
  },
  render: (args) => ({
    components: { MatchDial },
    setup() {
      const index = ref(args.shown - 1)
      watch(
        () => [args.shown, args.matches.length] as const,
        ([wanted, count]) => (index.value = Math.max(0, Math.min(wanted, count) - 1)),
      )
      return { args, index, withResults }
    },
    template: `<MatchDial v-model="index" :steps="withResults(args.matches, args.state === 'over' ? args.current : args.current - 1)" :current="args.current - 1" :state="args.state" />`,
  }),
} satisfies Meta<Args>

export const Six: StoryObj<Args> = {
  name: '6 матчей',
  args: { matches: matches(6), current: 3, shown: 3 },
}

export const Asking: StoryObj<Args> = {
  name: 'Ждёт действия участника',
  args: { matches: matches(6), current: 3, shown: 3, state: 'asking' },
}

export const Resting: StoryObj<Args> = {
  name: 'Ждёт стола',
  args: { matches: matches(6), current: 3, shown: 3, state: 'resting' },
}

export const Ending: StoryObj<Args> = {
  name: 'Конец игры',
  args: { matches: matches(6) },
  argTypes: { current: { control: false }, shown: { control: false }, state: { control: false } },
  render: (args) => ({
    components: { Button, MatchDial },
    setup() {
      const last = () => args.matches.length - 1
      const index = ref(last())
      const state = ref<DialState>('playing')
      watch(last, (value) => (index.value = value))
      return { args, index, state, last, withResults }
    },
    template: `
      <MatchDial v-model="index" :steps="withResults(args.matches, state === 'over' ? args.matches.length : last())" :current="last()" :state="state" />
      <Button size="lg" @click="state = state === 'over' ? 'playing' : 'over'">
        {{ state === 'over' ? 'Вернуть к началу' : 'Счёт введён' }}
      </Button>
    `,
  }),
}

export const Two: StoryObj<Args> = {
  name: '2 матча',
  args: { matches: matches(2), current: 1, shown: 1 },
}

export const Three: StoryObj<Args> = {
  name: '3 матча',
  args: { matches: matches(3), current: 2, shown: 2 },
}

export const TwoDigits: StoryObj<Args> = {
  name: '12 матчей: переход 9 → 10',
  args: { matches: matches(12), current: 3, shown: 9 },
}
