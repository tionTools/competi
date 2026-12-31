<script setup lang="ts">
import { useI18n } from 'vue-i18n'

const { t } = useI18n()
defineProps<{ isPair: boolean }>()
</script>

<template>
  <span
    class="block w-max shrink-0 rounded-sm bg-primary px-1.75 py-px text-[0.9375rem]/snug font-bold"
  >
    {{ t(isPair ? 'results.yourPair' : 'results.you') }}
  </span>
</template>
