<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import picture from '@/assets/player/call.svg'
import { NoticeDialog } from '@/components/ui/notice-dialog'
import { useParticipantStore } from '@/stores/participant'
import type { Sport } from '@/types/shared/competition'
import { summonsTitle } from './status'

const { t } = useI18n()

const props = defineProps<{ sport: Sport }>()

const participantStore = useParticipantStore()
const isOpen = computed({
  get: () => !!participantStore.summons,
  set: (value) => {
    if (!value) participantStore.dismissSummons()
  },
})

// Kept after the message is gone: the dialog is still seen while it closes.
const title = ref('')
watch(
  () => participantStore.summons,
  (sent) => {
    if (sent) title.value = summonsTitle(sent.summons, props.sport)
  },
  { immediate: true },
)
</script>

<template>
  <NoticeDialog
    v-model:open="isOpen"
    :title="title"
    :description="t('status.summonText')"
    :picture="picture"
  />
</template>
