<script setup lang="ts">
import { useI18n } from 'vue-i18n'
import { participantName } from '@/components/common/labels'
import { participantColor } from '@/components/common/participantColor'
import { Badge } from '@/components/ui/badge'
import type { ParticipantMatch } from '@/types/shared/participation'

defineProps<{ partner: ParticipantMatch['own'][number] }>()

const { t } = useI18n()
</script>

<template>
  <div class="mt-1 flex items-center gap-2 text-white">
    <Badge :color="participantColor(partner.number)">{{ partner.number }}</Badge>
    <p class="min-w-0 flex-1 truncate">{{ participantName(partner) }}</p>
    <span class="shrink-0 rounded-full bg-white/15 px-2.5 py-0.5 text-sm font-medium">
      {{ t('ownMatch.partner') }}
    </span>
  </div>
</template>
