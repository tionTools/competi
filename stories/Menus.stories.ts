import type { Meta, StoryObj } from '@storybook/vue3-vite'
import ActionsMenu, { type MenuAction } from '@/components/common/ActionsMenu.vue'
import TableBadge from '@/components/creator/TableBadge.vue'
import EditIcon from '@/components/icons/EditIcon.vue'
import SendIcon from '@/components/icons/SendIcon.vue'
import SettingsIcon from '@/components/icons/SettingsIcon.vue'
import TrashIcon from '@/components/icons/TrashIcon.vue'
import { anna, longNamed } from './data'

export default { title: 'Меню' } satisfies Meta

const actions: MenuAction[] = [
  { label: 'Изменить имя', icon: EditIcon, run: () => {} },
  { label: 'Недоступный пункт', icon: SendIcon, isDisabled: true, run: () => {} },
  { label: 'Удалить', icon: TrashIcon, isDestructive: true, run: () => {} },
]

export const Actions: StoryObj = {
  name: 'Меню действий',
  render: () => ({
    components: { ActionsMenu },
    setup: () => ({ actions, SettingsIcon }),
    template: `
      <div class="flex justify-between">
        <p>Меню страницы</p>
        <ActionsMenu :actions="actions"><template #header>Турнир 1234</template></ActionsMenu>
      </div>
      <div class="flex justify-between">
        <p>Со своей иконкой</p>
        <ActionsMenu :actions="actions" :icon="SettingsIcon" />
      </div>
      <div class="flex justify-between">
        <p>Недоступно</p>
        <ActionsMenu :actions="actions" is-disabled />
      </div>
    `,
  }),
}

export const Tables: StoryObj = {
  name: 'Окошко стола',
  render: () => ({
    components: { TableBadge },
    setup: () => ({ match: { gameName: '1 × 1', members: [[anna], [longNamed]] } }),
    template: `
      <div class="flex gap-3">
        <TableBadge :table="1" :tables="[1, 2]" sport="table-tennis" :match="match" />
        <TableBadge :table="2" :tables="[1, 2]" sport="table-tennis" />
      </div>
    `,
  }),
}
