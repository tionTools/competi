<script setup lang="ts">
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { useCreatorStore } from '@/stores/creator'
import type { Competition, CompetitionSettings } from '@/types/shared/competition'
import SettingsForm from './SettingsForm.vue'

defineProps<{ competition: Competition }>()

const open = defineModel<boolean>('open', { required: true })

const creatorStore = useCreatorStore()

async function save({ name, startTime, tableCount }: CompetitionSettings) {
  await creatorStore.updateSettings({ name, startTime, tableCount })
  open.value = false
}
</script>

<template>
  <Dialog v-model:open="open">
    <DialogContent class="gap-6">
      <DialogHeader>
        <DialogTitle>Настройки</DialogTitle>
        <DialogDescription>Название и время начала сразу увидят все участники.</DialogDescription>
      </DialogHeader>
      <SettingsForm
        :initial="{
          name: competition.name,
          startTime: competition.startTime,
          sport: competition.sport,
          tableCount: competition.tables.length,
        }"
        :save="save"
        submit-label="Сохранить"
        failure-message="Couldn't save the settings."
      />
    </DialogContent>
  </Dialog>
</template>
