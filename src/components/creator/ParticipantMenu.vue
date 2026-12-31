<script setup lang="ts">
import { EllipsisVertical } from '@lucide/vue'
import { computed, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import ActionsMenu, { type MenuAction } from '@/components/common/ActionsMenu.vue'
import { fullParticipantLabel, participantLabel } from '@/components/common/labels'
import PlayerName from '@/components/common/PlayerName.vue'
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

const { t } = useI18n()

const creatorStore = useCreatorStore()
const isSummoning = ref(false)
const isRenaming = ref(false)
const isRemoving = ref(false)
const isMarkingLeft = ref(false)

const actions = computed(() => {
  const available: MenuAction[] = [
    { label: t('participants.rename'), icon: EditIcon, run: () => (isRenaming.value = true) },
  ]
  if (!props.participant.isManual && !props.participant.hasLeft) {
    available.unshift({
      label: t('participants.message'),
      icon: SendIcon,
      run: () => (isSummoning.value = true),
    })
  }
  if (props.canRemove) {
    available.push({
      label: t('common.remove'),
      icon: TrashIcon,
      isDestructive: true,
      run: () => (isRemoving.value = true),
    })
  } else {
    available.push({
      label: t('participants.left'),
      icon: RemovePersonIcon,
      isDestructive: true,
      run: () => (isMarkingLeft.value = true),
    })
  }
  return available
})
</script>

<template>
  <ActionsMenu :icon="EllipsisVertical" :actions="actions">
    <template #header>
      <PlayerName :player="participant" marks-manual has-presence />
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
    :description="t(participant.isManual ? 'participants.renameManual' : 'participants.renameHint')"
    :save="(name) => creatorStore.rename(participant.number, name)"
  />
  <ConfirmDialog
    v-model:open="isRemoving"
    :title="t('participants.removeTitle')"
    :description="t('participants.removeText', { name: participantLabel(participant) })"
    :confirm-label="t('common.remove')"
    @confirm="creatorStore.remove(participant.number)"
  />
  <ConfirmDialog
    v-model:open="isMarkingLeft"
    :title="t('participants.leftTitle')"
    :description="t('participants.leftText', { name: fullParticipantLabel(participant) })"
    :confirm-label="t('participants.leftConfirm')"
    @confirm="creatorStore.markLeft(participant.number)"
  />
</template>
