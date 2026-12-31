<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import WarningMessage from '@/components/common/WarningMessage.vue'

const WARNING_SHARE = 0.9

const props = defineProps<{ count: number; max: number }>()

const { t } = useI18n()

const isFull = computed(() => props.count >= props.max)
</script>

<template>
  <WarningMessage
    v-if="count >= max * WARNING_SHARE"
    :title="t(isFull ? 'joinForm.full' : 'limit.almost')"
  >
    {{ t('limit.count', { count, max }) }}
    {{ isFull ? t('limit.closed') : t('limit.left', { left: max - count }) }}
  </WarningMessage>
</template>
