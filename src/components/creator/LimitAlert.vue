<script setup lang="ts">
import { computed } from 'vue'
import WarningMessage from '@/components/common/WarningMessage.vue'

const WARNING_SHARE = 0.9

const props = defineProps<{ count: number; max: number }>()

const isFull = computed(() => props.count >= props.max)
</script>

<template>
  <WarningMessage
    v-if="count >= max * WARNING_SHARE"
    role="alert"
    :title="isFull ? 'Мест больше нет' : 'Места заканчиваются'"
  >
    Участников: {{ count }} из {{ max }}.
    {{ isFull ? 'Новые участники не смогут войти.' : `Осталось мест: ${max - count}.` }}
  </WarningMessage>
</template>
