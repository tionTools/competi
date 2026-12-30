<script setup lang="ts">
import { MonitorSmartphone, UserRound } from '@lucide/vue'
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import ActionsMenu, { type MenuAction } from '@/components/common/ActionsMenu.vue'
import LanguageLabel from '@/components/common/LanguageLabel.vue'
import DownloadIcon from '@/components/icons/DownloadIcon.vue'
import FlagIcon from '@/components/icons/FlagIcon.vue'
import SettingsIcon from '@/components/icons/SettingsIcon.vue'
import ReceiptIcon from '@/components/split-bill/ReceiptIcon.vue'
import SplitBillDialog from '@/components/split-bill/SplitBillDialog.vue'
import { ConfirmDialog } from '@/components/ui/confirm-dialog'
import { DropdownMenuItem } from '@/components/ui/dropdown-menu'
import { canInstall, install } from '@/lib/install'
import { useCreatorStore } from '@/stores/creator'
import { useRoleStore } from '@/stores/role'
import type { Competition } from '@/types/shared/competition'
import AccessDialog from './AccessDialog.vue'
import SettingsDialog from './SettingsDialog.vue'

const props = defineProps<{ competition: Competition | null }>()

const creatorStore = useCreatorStore()
const roleStore = useRoleStore()
const router = useRouter()
const isEditing = ref(false)
const isSharingAccess = ref(false)
const isSplittingBill = ref(false)
const isFinishing = ref(false)

function openParticipantPage() {
  if (roleStore.participantPage) void router.replace(roleStore.participantPage)
  // Not `replace`: whoever changes their mind goes back to their competition.
  else if (props.competition) {
    void router.push({ name: 'participant', params: { number: props.competition.number } })
  }
}

const actions: MenuAction[] = [
  { label: 'Настройки', icon: SettingsIcon, run: () => (isEditing.value = true) },
  {
    label: 'Управлять с другого устройства',
    icon: MonitorSmartphone,
    run: () => (isSharingAccess.value = true),
  },
  { label: 'Разделить счёт', icon: ReceiptIcon, run: () => (isSplittingBill.value = true) },
  {
    label: 'Завершить турнир',
    icon: FlagIcon,
    isDestructive: true,
    run: () => (isFinishing.value = true),
  },
]
</script>

<template>
  <ActionsMenu :actions="actions" :is-disabled="!competition">
    <template #more>
      <DropdownMenuItem @select="openParticipantPage">
        <UserRound />
        {{ roleStore.participantPage ? 'Открыть как участник' : 'Стать участником' }}
      </DropdownMenuItem>
      <DropdownMenuItem disabled class="data-disabled:opacity-100">
        <LanguageLabel />
      </DropdownMenuItem>
      <DropdownMenuItem v-if="canInstall()" @select="install">
        <DownloadIcon />
        Установить приложение
      </DropdownMenuItem>
    </template>
  </ActionsMenu>
  <template v-if="competition">
    <SettingsDialog v-model:open="isEditing" :competition="competition" />
    <AccessDialog v-model:open="isSharingAccess" :number="competition.number" />
    <SplitBillDialog v-model:open="isSplittingBill" :competition="competition" />
  </template>
  <ConfirmDialog
    v-model:open="isFinishing"
    title="Завершить турнир?"
    description="Все участники вернутся на главную страницу."
    warning="Результаты и другие данные турнира удалятся навсегда."
    cancel-label="Вернуться к турниру"
    confirm-label="Завершить и удалить данные"
    @confirm="creatorStore.finish()"
  />
</template>
