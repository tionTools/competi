import type { Meta, StoryObj } from '@storybook/vue3-vite'
import WarningDisclosure from '@/components/common/WarningDisclosure.vue'
import WarningMessage from '@/components/common/WarningMessage.vue'
import LimitAlert from '@/components/creator/LimitAlert.vue'
import WarningIcon from '@/components/icons/WarningIcon.vue'
import { Button } from '@/components/ui/button'
import ToastItem from '@/components/ui/toast/ToastItem.vue'
import { toast } from '@/lib/toasts'

export default { title: 'Сообщения' } satisfies Meta

export const Toasts: StoryObj = {
  name: 'Тосты',
  render: () => ({
    components: { Button, ToastItem },
    setup: () => ({ toast }),
    template: `
      <ToastItem kind="success" text="Настройки сохранены" />
      <ToastItem kind="error" text="Couldn't save the settings." />
      <Button variant="outline" @click="toast.success('Настройки сохранены')">Показать успех</Button>
      <Button variant="outline" @click="toast.error('Couldn\\'t save the settings.')">Показать ошибку</Button>
    `,
  }),
}

export const Warnings: StoryObj = {
  name: 'Предупреждения',
  render: () => ({
    components: { LimitAlert, WarningDisclosure, WarningMessage },
    template: `
      <div class="grid gap-2">
        <p class="text-sm text-muted-foreground">WarningMessage</p>
        <WarningMessage title="Ссылка даёт полный доступ">Отправляйте её только тем, кому доверяете.</WarningMessage>
      </div>
      <div class="grid gap-2">
        <p class="text-sm text-muted-foreground">WarningDisclosure: раскрывается</p>
        <WarningDisclosure title="Не закрывайте страницу" is-open>Текст виден, пока блок раскрыт.</WarningDisclosure>
        <WarningDisclosure title="Не закрывайте страницу">Текст виден, пока блок раскрыт.</WarningDisclosure>
      </div>
      <div class="grid gap-2">
        <p class="text-sm text-muted-foreground">LimitAlert: места заканчиваются и закончились</p>
        <LimitAlert :count="95" :max="100" />
        <LimitAlert :count="100" :max="100" />
      </div>
    `,
  }),
}

/** No component yet: the classes are copied from the forms named above each one. */
export const Errors: StoryObj = {
  name: 'Повтор: ошибки в формах',
  render: () => ({
    components: { WarningIcon },
    template: `
      <div class="grid gap-2">
        <p class="text-sm text-muted-foreground">SettingsForm, GameForm, NameForm, BillForm, BillResult</p>
        <p class="flex gap-2 rounded-md border border-alert-foreground/30 bg-alert p-2.5 text-[0.9375rem]/snug font-bold text-alert-foreground">
          <WarningIcon class="size-5 shrink-0" />
          Couldn't save the settings.
        </p>
      </div>
      <div class="grid gap-2">
        <p class="text-sm text-muted-foreground">ScoreForm, SummonForm, AddParticipantForm, ParticipantRenameForm</p>
        <p class="text-sm text-destructive">Couldn't save the score. Check your connection and try again.</p>
      </div>
      <div class="grid gap-2">
        <p class="text-sm text-muted-foreground">GameTablesForm, GameAdditionForm, AccessLink</p>
        <p class="font-bold text-destructive">Couldn't create the link. Check your connection and try again.</p>
      </div>
    `,
  }),
}
