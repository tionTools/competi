<script setup lang="ts">
import { LogOut, Pencil } from '@lucide/vue'
import { ref } from 'vue'
import ActionsMenu, { type MenuAction } from '@/components/common/ActionsMenu.vue'
import ParticipantRenameDialog from '@/components/common/ParticipantRenameDialog.vue'
import { ConfirmDialog } from '@/components/ui/confirm-dialog'
import { useParticipantStore } from '@/stores/participant'
import type { Participation } from '@/types/shared/participation'

defineProps<{ participation: Participation }>()

const participantStore = useParticipantStore()
const isRenaming = ref(false)
const isLeaving = ref(false)

const actions: MenuAction[] = [
  { label: 'Изменить имя', icon: Pencil, run: () => (isRenaming.value = true) },
  {
    label: 'Выйти из соревнования',
    icon: LogOut,
    isDestructive: true,
    run: () => (isLeaving.value = true),
  },
]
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
