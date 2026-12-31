<script setup lang="ts">
import { MonitorSmartphone, UserRound } from '@lucide/vue'
import { computed, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { useRouter } from 'vue-router'
import ActionsMenu, { type MenuAction } from '@/components/common/ActionsMenu.vue'
import LanguageDialog from '@/components/common/LanguageDialog.vue'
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

const { t } = useI18n()

const creatorStore = useCreatorStore()
const roleStore = useRoleStore()
const router = useRouter()
const isEditing = ref(false)
const isSharingAccess = ref(false)
const isSplittingBill = ref(false)
const isChoosingLanguage = ref(false)
const isFinishing = ref(false)

function openParticipantPage() {
  if (roleStore.participantPage) void router.replace(roleStore.participantPage)
  // Not `replace`: whoever changes their mind goes back to their competition.
  else if (props.competition) {
    void router.push({ name: 'participant', params: { number: props.competition.number } })
  }
}

const actions = computed<MenuAction[]>(() => [
  { label: t('settings.title'), icon: SettingsIcon, run: () => (isEditing.value = true) },
  {
    label: t('competitionMenu.access'),
    icon: MonitorSmartphone,
    run: () => (isSharingAccess.value = true),
  },
  {
    label: t('competitionMenu.splitBill'),
    icon: ReceiptIcon,
    run: () => (isSplittingBill.value = true),
  },
  {
    label: t('competitionMenu.finish'),
    icon: FlagIcon,
    isDestructive: true,
    run: () => (isFinishing.value = true),
  },
])
</script>

<template>
  <ActionsMenu :actions="actions" :is-disabled="!competition">
    <template #more="{ choose }">
      <DropdownMenuItem @select="openParticipantPage">
        <UserRound />
        {{
          t(
            roleStore.participantPage
              ? 'competitionMenu.openAsParticipant'
              : 'competitionMenu.becomeParticipant',
          )
        }}
      </DropdownMenuItem>
      <DropdownMenuItem @select="choose(() => (isChoosingLanguage = true))">
        <LanguageLabel />
      </DropdownMenuItem>
      <DropdownMenuItem v-if="canInstall()" @select="install">
        <DownloadIcon />
        {{ t('home.install') }}
      </DropdownMenuItem>
    </template>
  </ActionsMenu>
  <LanguageDialog v-model:open="isChoosingLanguage" />
  <template v-if="competition">
    <SettingsDialog v-model:open="isEditing" :competition="competition" />
    <AccessDialog v-model:open="isSharingAccess" :number="competition.number" />
    <SplitBillDialog v-model:open="isSplittingBill" :competition="competition" />
  </template>
  <ConfirmDialog
    v-model:open="isFinishing"
    :title="t('competitionMenu.finishTitle')"
    :description="t('competitionMenu.finishText')"
    :warning="t('competitionMenu.finishWarning')"
    :cancel-label="t('competitionMenu.finishCancel')"
    :confirm-label="t('competitionMenu.finishConfirm')"
    @confirm="creatorStore.finish()"
  />
</template>
