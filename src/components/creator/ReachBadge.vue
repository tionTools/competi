<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import BellIcon from '@/components/icons/BellIcon.vue'
import SendIcon from '@/components/icons/SendIcon.vue'
import type { Participant, SummonsState } from '@/types/shared/competition'

const props = defineProps<{ participant: Participant }>()

const { t } = useI18n()

const MESSAGE_LABELS: Record<SummonsState, string> = {
  sent: 'participants.messageSent',
  shown: 'participants.messageShown',
}

const label = computed(() => {
  const { hasNotifications, summonsState } = props.participant
  return [
    hasNotifications && t('participants.notificationsOn'),
    summonsState && t(MESSAGE_LABELS[summonsState]),
  ]
    .filter(Boolean)
    .join('. ')
})
</script>

<template>
  <span v-if="label" :title="label" class="relative shrink-0 text-muted-foreground">
    <component :is="participant.hasNotifications ? BellIcon : SendIcon" class="size-4.75" />
    <span
      v-if="participant.summonsState"
      class="absolute -top-1 -right-1 size-3 rounded-full border-[1.5px]"
      :class="
        participant.summonsState === 'shown'
          ? 'border-card bg-success'
          : 'border-foreground bg-primary'
      "
    />
  </span>
</template>
