import type { Meta, StoryObj } from '@storybook/vue3-vite'
import { ref } from 'vue'
import VictoryScreen from '@/components/participant/victory/VictoryScreen.vue'
import { Button } from '@/components/ui/button'
import { unlockSounds } from '@/lib/sounds'

interface Args {
  title: string
  text: string
}

export default {
  title: 'Участник/Победа в игре',
  args: { title: 'Вы победили!', text: 'Игра окончена. Первое место ваше!' },
  parameters: { controls: { disable: false } },
  argTypes: {
    title: { name: 'Заголовок', control: 'text' },
    text: { name: 'Текст', control: 'text' },
  },
  render: (args) => ({
    components: { Button, VictoryScreen },
    setup: () => ({ args, isOpen: ref(true), unlockSounds }),
    template: `
      <Button size="lg" @click="unlockSounds(); isOpen = true">Показать ещё раз</Button>
      <VictoryScreen v-model:open="isOpen" v-bind="args" />
    `,
  }),
} satisfies Meta<Args>

export const Victory: StoryObj<Args> = { name: 'Взрыв из кубка' }
