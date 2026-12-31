<script setup lang="ts">
import { useI18n } from 'vue-i18n'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import type { Sport } from '@/types/shared/competition'
import ParticipantRenameForm from './ParticipantRenameForm.vue'

const props = defineProps<{
  name: string
  sport: Sport
  description: string
  /** Rejects when the name wasn't saved: the dialog then stays open. */
  save: (name: string) => Promise<void>
}>()

const open = defineModel<boolean>('open', { required: true })

const { t } = useI18n()

async function saveAndClose(name: string) {
  await props.save(name)
  open.value = false
}
</script>

<template>
  <Dialog v-model:open="open">
    <DialogContent class="gap-6">
      <DialogHeader>
        <DialogTitle>{{ t('participants.rename') }}</DialogTitle>
        <DialogDescription>{{ description }}</DialogDescription>
      </DialogHeader>
      <ParticipantRenameForm :name="name" :sport="sport" :save="saveAndClose" />
    </DialogContent>
  </Dialog>
</template>
