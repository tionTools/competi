<script setup lang="ts">
import { useI18n } from 'vue-i18n'
import { fullParticipantLabel } from '@/components/common/labels'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import type { Participant, Sport } from '@/types/shared/competition'
import SummonForm from './SummonForm.vue'

defineProps<{ participant: Participant; sport: Sport; tables: number[] }>()

const { t } = useI18n()
const open = defineModel<boolean>('open', { required: true })
</script>

<template>
  <Dialog v-model:open="open">
    <DialogContent class="gap-6">
      <DialogHeader>
        <DialogTitle>{{ t('participants.message') }}</DialogTitle>
        <DialogDescription class="wrap-anywhere">
          {{ t('summon.recipient', { name: fullParticipantLabel(participant) }) }}
        </DialogDescription>
      </DialogHeader>
      <SummonForm :participant="participant" :sport="sport" :tables="tables" @sent="open = false" />
    </DialogContent>
  </Dialog>
</template>
