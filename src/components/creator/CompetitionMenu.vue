<script setup lang="ts">
import { MonitorSmartphone, UserRound } from '@lucide/vue'
import { computed, ref } from 'vue'
import { useRouter } from 'vue-router'
import ActionsMenu, { type MenuAction } from '@/components/common/ActionsMenu.vue'
import LanguageLabel from '@/components/common/LanguageLabel.vue'
import AddPersonIcon from '@/components/icons/AddPersonIcon.vue'
import DownloadIcon from '@/components/icons/DownloadIcon.vue'
import FlagIcon from '@/components/icons/FlagIcon.vue'
import LockIcon from '@/components/icons/LockIcon.vue'
import SettingsIcon from '@/components/icons/SettingsIcon.vue'
import UnlockIcon from '@/components/icons/UnlockIcon.vue'
import ReceiptIcon from '@/components/split-bill/ReceiptIcon.vue'
import SplitBillDialog from '@/components/split-bill/SplitBillDialog.vue'
import { ConfirmDialog } from '@/components/ui/confirm-dialog'
import { DropdownMenuItem } from '@/components/ui/dropdown-menu'
import { canInstall, install } from '@/lib/install'
import { useCreatorStore } from '@/stores/creator'
import { useRoleStore } from '@/stores/role'
import type { Competition } from '@/types/shared/competition'
import AccessDialog from './AccessDialog.vue'
import AddParticipantDialog from './AddParticipantDialog.vue'
import SettingsDialog from './SettingsDialog.vue'

const props = defineProps<{ competition: Competition; isFull: boolean }>()

const creatorStore = useCreatorStore()
const roleStore = useRoleStore()
const router = useRouter()
const isAdding = ref(false)
const isEditing = ref(false)
const isSharingAccess = ref(false)
const isSplittingBill = ref(false)
const isFinishing = ref(false)

const actions = computed<MenuAction[]>(() => [
  {
    label: 'Добавить участника',
    icon: AddPersonIcon,
    isDisabled: props.isFull,
    run: () => (isAdding.value = true),
  },
  { label: 'Настройки', icon: SettingsIcon, run: () => (isEditing.value = true) },
  {
    label: 'Управлять с другого устройства',
    icon: MonitorSmartphone,
    run: () => (isSharingAccess.value = true),
  },
  { label: 'Разделить счёт', icon: ReceiptIcon, run: () => (isSplittingBill.value = true) },
  props.competition.isJoinClosed
    ? {
        label: 'Открыть приём участников',
        icon: UnlockIcon,
        run: () => creatorStore.setJoinClosed(false),
      }
    : {
        label: 'Закрыть приём участников',
        icon: LockIcon,
        run: () => creatorStore.setJoinClosed(true),
      },
  {
    label: 'Завершить турнир',
    icon: FlagIcon,
    isDestructive: true,
    run: () => (isFinishing.value = true),
  },
])
</script>

<template>
  <ActionsMenu label="Меню турнира" :actions="actions">
    <template #more>
      <DropdownMenuItem
        v-if="roleStore.participantPage"
        @select="router.replace(roleStore.participantPage)"
      >
        <UserRound />
        Открыть как участник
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
  <AddParticipantDialog v-model:open="isAdding" :sport="competition.sport" />
  <SettingsDialog v-model:open="isEditing" :competition="competition" />
  <AccessDialog v-model:open="isSharingAccess" :number="competition.number" />
  <SplitBillDialog v-model:open="isSplittingBill" :competition="competition" />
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
