import type { Meta, StoryObj } from '@storybook/vue3-vite'
import BackHeader from '@/components/common/BackHeader.vue'
import StickyAction from '@/components/common/StickyAction.vue'
import CheckIcon from '@/components/icons/CheckIcon.vue'
import NextIcon from '@/components/icons/NextIcon.vue'
import PlusIcon from '@/components/icons/PlusIcon.vue'
import { Button, buttonVariants } from '@/components/ui/button'

export default { title: 'Кнопки' } satisfies Meta

const VARIANTS = ['default', 'outline', 'destructive', 'secondary', 'ghost', 'link'] as const
const SIZES = ['lg', 'default', 'sm', 'xs'] as const
const ICON_SIZES = ['icon', 'icon-lg', 'icon-sm', 'icon-xs'] as const

export const Variants: StoryObj = {
  name: 'Виды',
  render: () => ({
    components: { Button },
    setup: () => ({ VARIANTS }),
    template: `
      <div v-for="variant in VARIANTS" :key="variant" class="grid gap-2">
        <p class="text-sm text-muted-foreground">{{ variant }}</p>
        <div class="grid grid-cols-2 gap-3">
          <Button :variant="variant">Сохранить</Button>
          <Button :variant="variant" disabled>Недоступна</Button>
        </div>
      </div>
    `,
  }),
}

export const Sizes: StoryObj = {
  name: 'Размеры',
  render: () => ({
    components: { Button, PlusIcon },
    setup: () => ({ SIZES, ICON_SIZES }),
    template: `
      <div v-for="size in SIZES" :key="size" class="grid justify-items-start gap-2">
        <p class="text-sm text-muted-foreground">{{ size }}</p>
        <Button :size="size">Сохранить</Button>
      </div>
      <div class="flex items-end gap-4">
        <div v-for="size in ICON_SIZES" :key="size" class="grid justify-items-center gap-2">
          <Button :size="size" variant="outline"><PlusIcon /></Button>
          <p class="text-sm text-muted-foreground">{{ size }}</p>
        </div>
      </div>
    `,
  }),
}

export const Icons: StoryObj = {
  name: 'С иконкой',
  render: () => ({
    components: { Button, CheckIcon, NextIcon },
    template: `
      <Button size="lg"><CheckIcon class="size-5.5" /> Иконка слева</Button>
      <Button size="lg">Иконка у края <NextIcon data-icon="end" class="size-6" /></Button>
      <Button variant="outline"><CheckIcon /> Обычный размер</Button>
    `,
  }),
}

export const OnPage: StoryObj = {
  name: 'Шапка с «Назад» и кнопка внизу экрана',
  render: () => ({
    components: { BackHeader, StickyAction, Button },
    template: `
      <BackHeader title="Новый турнир" />
      <div class="rounded-xl border bg-card" style="height: 40rem" />
      <StickyAction><Button size="lg">Создать турнир</Button></StickyAction>
    `,
  }),
}

export const AsLink: StoryObj = {
  name: 'Ссылка в виде кнопки',
  render: () => ({
    setup: () => ({ classes: buttonVariants({ size: 'lg' }) }),
    template: `<RouterLink :to="{ name: 'home' }" :class="classes">На главную</RouterLink>`,
  }),
}
