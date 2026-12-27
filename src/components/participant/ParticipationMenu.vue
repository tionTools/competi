<script setup lang="ts">
import { Bell, BellOff, LogOut, Pencil } from '@lucide/vue'
import { computed, ref } from 'vue'
import ActionsMenu, { type MenuAction } from '@/components/participant/common/ActionsMenu.vue'
import ParticipantRenameDialog from '@/components/participant/common/ParticipantRenameDialog.vue'
import { ConfirmDialog } from '@/components/participant/ui/confirm-dialog'
import { useNotificationSwitch } from '@/composables/useNotificationSwitch'
import { useNotificationStore } from '@/stores/notifications'
import { useParticipantStore } from '@/stores/participant'
import type { Participation } from '@/types/shared/participation'

defineProps<{ participation: Participation }>()

const participantStore = useParticipantStore()
const notificationStore = useNotificationStore()
const { enable, disable } = useNotificationSwitch()
const isRenaming = ref(false)
const isLeaving = ref(false)

const notificationActions = computed<MenuAction[]>(() => {
  if (notificationStore.isSaving) return []
  if (notificationStore.isEnabled) {
    return [{ label: 'Отключить уведомления', icon: BellOff, run: disable }]
  }
  return notificationStore.isOffered && !notificationStore.isDenied
    ? [{ label: 'Включить уведомления', icon: Bell, run: enable }]
    : []
})

const actions = computed<MenuAction[]>(() => [
  { label: 'Изменить имя', icon: Pencil, run: () => (isRenaming.value = true) },
  ...notificationActions.value,
  {
    label: 'Выйти из соревнования',
    icon: LogOut,
    isDestructive: true,
    run: () => (isLeaving.value = true),
  },
])
</script>

<template>
  <ActionsMenu label="Меню участника" :actions="actions" />
  <ParticipantRenameDialog
    v-model:open="isRenaming"
    :name="participation.name"
    :sport="participation.sport"
    description="Новое имя сразу увидят все."
    :save="participantStore.rename"
  />
  <ConfirmDialog
    v-model:open="isLeaving"
    title="Выйти из соревнования?"
    description="В несыгранных матчах победят соперники. Вернуться можно будет только как новый участник."
    confirm-label="Выйти"
    @confirm="participantStore.leave()"
  />
</template>
