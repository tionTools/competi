import type { Meta, StoryObj } from '@storybook/vue3-vite'
import { ref, watch } from 'vue'
import type { MatchCardData } from '@/components/participant/MatchCard.vue'
import MatchDial from '@/components/participant/MatchDial.vue'
import MatchSlider from '@/components/participant/MatchSlider.vue'
import { Button } from '@/components/ui/button'
import { anna, boris, dina, gone, longNamed, nameless } from './data'

interface Args {
  cards: MatchCardData[]
  current: number
  shown: number
}

const cards: MatchCardData[] = [
  { id: 'm1', tone: 'won', title: 'Победа', text: '2:1', opponents: [anna] },
  { id: 'm2', tone: 'lost', title: 'Поражение', text: '0:2', opponents: [boris] },
  { id: 'm3', tone: 'active', title: 'Стол 5', text: 'Пора играть!', opponents: [gone] },
  { id: 'm4', tone: 'ahead', title: 'Игра 1×1', text: 'До двух побед', opponents: [longNamed] },
  {
    id: 'm5',
    tone: 'ahead',
    title: 'Игра 2×2',
    text: 'До двух побед',
    opponents: [dina, nameless],
  },
  { id: 'm6', tone: 'ahead', title: 'Игра 1×1', text: 'До двух побед', opponents: [nameless] },
]

const story =
  (template: string): Meta<Args>['render'] =>
  (args) => ({
    components: { Button, MatchDial, MatchSlider },
    setup() {
      const index = ref(args.shown - 1)
      watch(
        () => [args.shown, args.cards.length] as const,
        ([wanted, count]) => (index.value = Math.max(0, Math.min(wanted, count) - 1)),
      )
      return { args, index }
    },
    template,
  })

const SLIDER = `
  <MatchSlider v-model="index" :cards="args.cards">
    <template #default="{ card }">
      <Button v-if="card.tone === 'active'" size="lg" class="w-full">Ввести счёт</Button>
    </template>
  </MatchSlider>
`

export default {
  title: 'Участник/Карточки матчей',
  args: { cards, current: 3, shown: 3 },
  parameters: { controls: { disable: false } },
  argTypes: {
    cards: { name: 'Карточки', control: 'object' },
    current: { name: 'Активный матч', control: { type: 'number', min: 1 } },
    shown: { name: 'Показан матч', control: { type: 'number', min: 1 } },
  },
  render: story(SLIDER),
} satisfies Meta<Args>

export const WithDial: StoryObj<Args> = {
  name: 'Вместе с кругом',
  render: story(
    `<MatchDial v-model="index" :steps="args.cards.map(({ id, tone }) => ({ id, result: ['won', 'lost'].includes(tone) ? tone : undefined }))" :current="args.current - 1" :state="args.cards[args.current - 1]?.tone === 'waiting' ? 'resting' : 'playing'" />${SLIDER}`,
  ),
}

export const Waiting: StoryObj<Args> = {
  ...WithDial,
  name: 'Ждёт стола',
  args: {
    cards: cards.map((card) =>
      card.tone === 'active'
        ? { ...card, tone: 'waiting', title: 'Отдыхайте', text: 'Ждём свободный стол' }
        : card,
    ),
  },
}

export const CardsOnly: StoryObj<Args> = {
  name: 'Только карточки',
  argTypes: { current: { control: false } },
}
