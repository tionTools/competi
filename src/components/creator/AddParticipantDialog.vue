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
import AddParticipantForm from './AddParticipantForm.vue'

defineProps<{ sport: Sport }>()

const { t } = useI18n()
const open = defineModel<boolean>('open', { required: true })
</script>

<template>
  <Dialog v-model:open="open">
    <DialogContent class="gap-6">
      <DialogHeader>
        <DialogTitle>{{ t('participants.add') }}</DialogTitle>
        <DialogDescription>{{ t('participants.addHint') }}</DialogDescription>
      </DialogHeader>
      <AddParticipantForm :sport="sport" @added="open = false" />
    </DialogContent>
  </Dialog>
</template>
