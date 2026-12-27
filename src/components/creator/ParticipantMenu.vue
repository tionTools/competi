<script setup lang="ts">
import { EllipsisVertical, Megaphone, Pencil, Trash2, UserRoundX } from '@lucide/vue'
import { computed, ref } from 'vue'
import ActionsMenu, { type MenuAction } from '@/components/common/ActionsMenu.vue'
import { participantLabel } from '@/components/common/labels'
import ParticipantRenameDialog from '@/components/common/ParticipantRenameDialog.vue'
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
    { label: 'Изменить имя', icon: Pencil, run: () => (isRenaming.value = true) },
  ]
  if (!props.participant.isManual && !props.participant.hasLeft) {
    available.unshift({
      label: 'Отправить сообщение',
      icon: Megaphone,
      run: () => (isSummoning.value = true),
    })
  }
  if (props.canRemove) {
    available.push({
      label: 'Удалить',
      icon: Trash2,
      isDestructive: true,
      run: () => (isRemoving.value = true),
    })
  } else {
    available.push({
      label: 'Больше не участвует',
      icon: UserRoundX,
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
  />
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
    :description="`${participantLabel(participant)} больше не будет участвовать в соревновании.`"
    confirm-label="Удалить"
    @confirm="creatorStore.remove(participant.number)"
  />
  <ConfirmDialog
    v-model:open="isMarkingLeft"
    title="Больше не участвует?"
    :description="`${participantLabel(participant)}: в несыгранных матчах победят соперники. Отменить это нельзя.`"
    confirm-label="Подтвердить"
    @confirm="creatorStore.markLeft(participant.number)"
  />
</template>
