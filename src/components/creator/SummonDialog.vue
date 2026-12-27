<script setup lang="ts">
import { participantLabel } from '@/components/common/labels'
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
const open = defineModel<boolean>('open', { required: true })
</script>

<template>
  <Dialog v-model:open="open">
    <DialogContent class="gap-6">
      <DialogHeader>
        <DialogTitle>Отправить сообщение</DialogTitle>
        <DialogDescription class="wrap-anywhere">
          Его получит {{ participantLabel(participant) }}, со звуком.
        </DialogDescription>
      </DialogHeader>
      <SummonForm :participant="participant" :sport="sport" :tables="tables" @sent="open = false" />
    </DialogContent>
  </Dialog>
</template>
