<script setup lang="ts">
import { Flag, Plus, Settings, UserRoundPlus, UserRoundX } from '@lucide/vue'
import { computed, ref } from 'vue'
import ActionsMenu, { type MenuAction } from '@/components/common/ActionsMenu.vue'
import { ConfirmDialog } from '@/components/ui/confirm-dialog'
import { useCreatorStore } from '@/stores/creator'
import type { Competition } from '@/types/shared/competition'
import AddParticipantDialog from './AddParticipantDialog.vue'
import SettingsDialog from './SettingsDialog.vue'

const props = defineProps<{ competition: Competition }>()

const creatorStore = useCreatorStore()
const isAdding = ref(false)
const isEditing = ref(false)
const isFinishing = ref(false)

const actions = computed<MenuAction[]>(() => [
  { label: 'Добавить участника', icon: Plus, run: () => (isAdding.value = true) },
  { label: 'Настройки', icon: Settings, run: () => (isEditing.value = true) },
  props.competition.isJoinClosed
    ? {
        label: 'Открыть приём участников',
        icon: UserRoundPlus,
        run: () => creatorStore.setJoinClosed(false),
      }
    : {
        label: 'Закрыть приём участников',
        icon: UserRoundX,
        run: () => creatorStore.setJoinClosed(true),
      },
  {
    label: 'Завершить турнир',
    icon: Flag,
    isDestructive: true,
    run: () => (isFinishing.value = true),
  },
])
</script>

<template>
  <ActionsMenu label="Меню соревнования" :actions="actions" />
  <AddParticipantDialog v-model:open="isAdding" :sport="competition.sport" />
  <SettingsDialog v-model:open="isEditing" :competition="competition" />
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
