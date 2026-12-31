<script setup lang="ts">
import { watch } from 'vue'
import { useI18n } from 'vue-i18n'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { toast } from '@/lib/toasts'
import { useCreatorStore } from '@/stores/creator'
import AccessLink from './AccessLink.vue'

defineProps<{ number: string }>()
const open = defineModel<boolean>('open', { required: true })

const { t } = useI18n()

const creatorStore = useCreatorStore()

// The link may be used after the dialog is closed: the creator should know then too.
watch(
  () => creatorStore.takenAccesses,
  () => {
    open.value = false
    toast.success(t('sharedAccess.opened'))
  },
)
</script>

<template>
  <Dialog v-model:open="open">
    <DialogContent class="grid-cols-[minmax(0,1fr)] gap-4">
      <DialogHeader>
        <DialogTitle>{{ t('sharedAccess.title') }}</DialogTitle>
        <DialogDescription>
          {{ t('sharedAccess.hint') }}
        </DialogDescription>
      </DialogHeader>
      <AccessLink :number="number" />
    </DialogContent>
  </Dialog>
</template>
