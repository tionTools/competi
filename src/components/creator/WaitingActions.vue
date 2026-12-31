<script setup lang="ts">
import { ref } from 'vue'
import { useI18n } from 'vue-i18n'
import AcceptAllIcon from '@/components/icons/AcceptAllIcon.vue'
import CloseIcon from '@/components/icons/CloseIcon.vue'
import { Button } from '@/components/ui/button'
import { ConfirmDialog } from '@/components/ui/confirm-dialog'
import { toast } from '@/lib/toasts'
import { useCreatorStore } from '@/stores/creator'
import type { Participant } from '@/types/shared/competition'

const props = defineProps<{ participants: Participant[] }>()

const { t } = useI18n()

const creatorStore = useCreatorStore()
const isRejecting = ref(false)

function confirmAll() {
  props.participants.forEach(({ number }) => creatorStore.confirm(number))
  toast.success(t('participants.accepted', { count: props.participants.length }))
}

function rejectAll() {
  props.participants.forEach(({ number }) => creatorStore.remove(number))
  toast.success(t('participants.rejected', { count: props.participants.length }))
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
      {{ t('participants.rejectAll') }}
    </Button>
    <Button
      type="button"
      variant="outline"
      class="text-[0.9375rem] max-[369px]:[&_svg]:hidden"
      :disabled="participants.length === 0"
      @click="confirmAll"
    >
      <AcceptAllIcon class="size-5" />
      {{ t('participants.acceptAll') }}
    </Button>
    <ConfirmDialog
      v-model:open="isRejecting"
      :title="t('participants.rejectTitle')"
      :description="t('participants.rejectText', { count: participants.length })"
      :confirm-label="t('participants.rejectConfirm')"
      @confirm="rejectAll"
    />
  </div>
</template>
