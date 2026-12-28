<script setup lang="ts">
import { ref } from 'vue'
import AcceptAllIcon from '@/components/icons/AcceptAllIcon.vue'
import CloseIcon from '@/components/icons/CloseIcon.vue'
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
  <div class="grid grid-cols-2 gap-2">
    <Button
      type="button"
      variant="destructive"
      class="border-[1.5px] border-destructive/50 text-[0.9375rem] max-[369px]:[&_svg]:hidden"
      :disabled="participants.length === 0"
      @click="isRejecting = true"
    >
      <CloseIcon />
      Отклонить всех
    </Button>
    <Button
      type="button"
      variant="outline"
      class="text-[0.9375rem] max-[369px]:[&_svg]:hidden"
      :disabled="participants.length === 0"
      @click="confirmAll"
    >
      <AcceptAllIcon class="size-5" />
      Принять всех
    </Button>
    <ConfirmDialog
      v-model:open="isRejecting"
      title="Отклонить все заявки?"
      :description="`Заявок на участие: ${participants.length}. Все ожидающие будут удалены из турнира.`"
      confirm-label="Отклонить все заявки"
      @confirm="rejectAll"
    />
  </div>
</template>
