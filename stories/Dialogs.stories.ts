import type { Meta, StoryObj } from '@storybook/vue3-vite'
import { ref, type Component } from 'vue'
import MatchDialog from '@/components/common/MatchDialog.vue'
import ParticipantRenameDialog from '@/components/common/ParticipantRenameDialog.vue'
import ScoreDialog from '@/components/common/ScoreDialog.vue'
import SportRulesProvider from '@/components/common/SportRulesProvider.vue'
import QrCodeDialog from '@/components/creator/QrCodeDialog.vue'
import SummonDialog from '@/components/creator/SummonDialog.vue'
import TimeDialog from '@/components/form/TimeDialog.vue'
import { Button } from '@/components/ui/button'
import { ConfirmDialog } from '@/components/ui/confirm-dialog'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { NoticeDialog } from '@/components/ui/notice-dialog'
import { anna, boris, longNamed } from './data'

export default { title: 'Диалоги' } satisfies Meta

/** Storybook reads `name` from the source, so each story states it itself. */
const dialog = (
  template: string,
  components: Record<string, Component>,
  values: Record<string, unknown> = {},
): StoryObj => ({
  render: () => ({
    components: { Button, ...components },
    setup: () => ({ ...values, isOpen: ref(true) }),
    template: `<Button variant="outline" @click="isOpen = true">Открыть</Button>${template}`,
  }),
})

export const Plain: StoryObj = {
  name: 'Обычный',
  ...dialog(
    `<Dialog v-model:open="isOpen">
    <DialogContent>
      <DialogHeader>
        <DialogTitle>Заголовок диалога</DialogTitle>
        <DialogDescription>Пояснение под заголовком.</DialogDescription>
      </DialogHeader>
      <Button size="lg" @click="isOpen = false">Готово</Button>
    </DialogContent>
  </Dialog>`,
    { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle },
  ),
}

export const Confirm: StoryObj = {
  name: 'Подтверждение',
  ...dialog(
    `<ConfirmDialog
    v-model:open="isOpen"
    title="Завершить турнир?"
    description="Участники увидят, что турнир закончился."
    warning="Вернуть его будет нельзя"
    confirm-label="Завершить"
  />`,
    { ConfirmDialog },
  ),
}

export const Notice: StoryObj = {
  name: 'Уведомление',
  ...dialog(
    `<NoticeDialog
    v-model:open="isOpen"
    title="Турнир завершён"
    description="Организатор закончил турнир."
  />`,
    { NoticeDialog },
  ),
}

export const Time: StoryObj = {
  name: 'Время',
  ...dialog(
    `<TimeDialog
    v-model="time"
    v-model:open="isOpen"
    title="Время начала"
    description="Когда начнётся турнир"
  />`,
    { TimeDialog },
    { time: ref('18:30') },
  ),
}

export const QrCode: StoryObj = {
  name: 'QR-код',
  ...dialog(
    '<QrCodeDialog v-model:open="isOpen" link="https://example.com/1234" number="1234" />',
    { QrCodeDialog },
  ),
}

export const Rename: StoryObj = {
  name: 'Имя участника',
  ...dialog(
    `<ParticipantRenameDialog
    v-model:open="isOpen"
    name="Анна"
    sport="table-tennis"
    description="Новое имя увидят все"
    :save="save"
  />`,
    { ParticipantRenameDialog },
    { save: async () => {} },
  ),
}

export const Summon: StoryObj = {
  name: 'Сообщение участнику',
  ...dialog(
    `<SummonDialog
    v-model:open="isOpen"
    :participant="anna"
    sport="table-tennis"
    :tables="[1, 2, 3]"
  />`,
    { SummonDialog },
    { anna },
  ),
}

export const Score: StoryObj = {
  name: 'Счёт (широкий)',
  ...dialog(
    `<SportRulesProvider sport="table-tennis">
    <ScoreDialog
      v-model:open="isOpen"
      description="Стол 1"
      series="first-to-two"
      :members="[[anna], [longNamed]]"
      :score="null"
      :saved="null"
      :save="save"
    />
  </SportRulesProvider>`,
    { ScoreDialog, SportRulesProvider },
    { anna, longNamed, save: async () => {} },
  ),
}

export const Match: StoryObj = {
  name: 'Матч (широкий)',
  ...dialog(
    `<MatchDialog
    v-model:open="isOpen"
    :match="match"
    sport="table-tennis"
    :is-pair="false"
    is-for-creator
    :members-of="membersOf"
  />`,
    { MatchDialog },
    {
      match: { side: 0, opponent: 1, table: null, score: [2, 1], isForfeit: false },
      membersOf: (side: number) => [side ? boris : anna],
    },
  ),
}
