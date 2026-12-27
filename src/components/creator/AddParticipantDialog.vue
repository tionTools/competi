<script setup lang="ts">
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
const open = defineModel<boolean>('open', { required: true })
</script>

<template>
  <Dialog v-model:open="open">
    <DialogContent class="gap-6">
      <DialogHeader>
        <DialogTitle>Добавить участника</DialogTitle>
        <DialogDescription>Для тех, кто не может войти со своего телефона.</DialogDescription>
      </DialogHeader>
      <AddParticipantForm :sport="sport" @added="open = false" />
    </DialogContent>
  </Dialog>
</template>
