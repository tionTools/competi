<script setup lang="ts">
import { CheckCheck, X } from '@lucide/vue'
import { ref } from 'vue'
import { Button } from '@/components/ui/button'
import { ConfirmDialog } from '@/components/ui/confirm-dialog'
import { toast } from '@/lib/toasts'
import { useCreatorStore } from '@/stores/creator'
import type { Participant } from '@/types/shared/competition'

const props = defineProps<{ participants: Participant[] }>()

const creatorStore = useCreatorStore()
const isRejecting = ref(false)

function confirmAll() {
  props.participants.forEach(({ number }) => creatorStore.confirm(number))
  toast.success(`Все приняты: ${props.participants.length}`)
}

function rejectAll() {
  props.participants.forEach(({ number }) => creatorStore.remove(number))
  toast.success(`Все отклонены: ${props.participants.length}`)
}
</script>

<template>
  <div class="flex gap-2">
    <Button
      type="button"
      variant="outline"
      size="icon"
      aria-label="Отклонить всех"
      :disabled="participants.length === 0"
      @click="isRejecting = true"
    >
      <X />
    </Button>
    <Button
      type="button"
      variant="outline"
      size="icon"
      aria-label="Принять всех"
      :disabled="participants.length === 0"
      @click="confirmAll"
    >
      <CheckCheck />
    </Button>
    <ConfirmDialog
      v-model:open="isRejecting"
      title="Отклонить всех?"
      :description="`Ждут подтверждения: ${participants.length}. Все они будут удалены из турнира.`"
      confirm-label="Отклонить"
      @confirm="rejectAll"
    />
  </div>
</template>
