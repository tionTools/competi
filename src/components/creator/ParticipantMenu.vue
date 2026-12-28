<script setup lang="ts">
import { EllipsisVertical } from '@lucide/vue'
import { computed, ref } from 'vue'
import ActionsMenu, { type MenuAction } from '@/components/common/ActionsMenu.vue'
import { fullParticipantLabel, participantLabel } from '@/components/common/labels'
import ParticipantName from '@/components/common/ParticipantName.vue'
import ParticipantRenameDialog from '@/components/common/ParticipantRenameDialog.vue'
import EditIcon from '@/components/icons/EditIcon.vue'
import RemovePersonIcon from '@/components/icons/RemovePersonIcon.vue'
import SendIcon from '@/components/icons/SendIcon.vue'
import TrashIcon from '@/components/icons/TrashIcon.vue'
import { ConfirmDialog } from '@/components/ui/confirm-dialog'
import { useCreatorStore } from '@/stores/creator'
import type { Participant, Sport } from '@/types/shared/competition'
import SummonDialog from './SummonDialog.vue'

const props = defineProps<{
  participant: Participant
  sport: Sport
  tables: number[]
  /** A participant of a game stays in it, so they are only marked as gone. */
  canRemove: boolean
}>()

const creatorStore = useCreatorStore()
const isSummoning = ref(false)
const isRenaming = ref(false)
const isRemoving = ref(false)
const isMarkingLeft = ref(false)

const actions = computed(() => {
  const available: MenuAction[] = [
    { label: 'Изменить имя', icon: EditIcon, run: () => (isRenaming.value = true) },
  ]
  if (!props.participant.isManual && !props.participant.hasLeft) {
    available.unshift({
      label: 'Отправить сообщение',
      icon: SendIcon,
      run: () => (isSummoning.value = true),
    })
  }
  if (props.canRemove) {
    available.push({
      label: 'Удалить',
      icon: TrashIcon,
      isDestructive: true,
      run: () => (isRemoving.value = true),
    })
  } else {
    available.push({
      label: 'Больше не участвует',
      icon: RemovePersonIcon,
      isDestructive: true,
      run: () => (isMarkingLeft.value = true),
    })
  }
  return available
})
</script>

<template>
  <ActionsMenu
    :label="`Действия: ${participantLabel(participant)}`"
    :icon="EllipsisVertical"
    :actions="actions"
  >
    <template #header>
      <ParticipantName :participant="participant" is-whole />
    </template>
  </ActionsMenu>
  <SummonDialog
    v-model:open="isSummoning"
    :participant="participant"
    :sport="sport"
    :tables="tables"
  />
  <ParticipantRenameDialog
    v-model:open="isRenaming"
    :name="participant.name"
    :sport="sport"
    :description="
      participant.isManual ? 'Участник добавлен вручную.' : 'Участник сразу увидит новое имя.'
    "
    :save="(name) => creatorStore.rename(participant.number, name)"
  />
  <ConfirmDialog
    v-model:open="isRemoving"
    title="Удалить участника?"
    :description="`${participantLabel(participant)} больше не будет участвовать в турнире.`"
    confirm-label="Удалить"
    @confirm="creatorStore.remove(participant.number)"
  />
  <ConfirmDialog
    v-model:open="isMarkingLeft"
    title="Больше не участвует?"
    :description="`${fullParticipantLabel(participant)}. Результаты сыгранных матчей сохранятся. В остальных матчах победят соперники. Отменить это нельзя.`"
    confirm-label="Подтвердить выбытие"
    @confirm="creatorStore.markLeft(participant.number)"
  />
</template>
