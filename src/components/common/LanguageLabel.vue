<script setup lang="ts">
import { useI18n } from 'vue-i18n'
import GlobeIcon from '@/components/icons/GlobeIcon.vue'
import { LANGUAGE_NAMES } from '@/lib/languages'
import { useLanguageStore } from '@/stores/language'

/** Attributes go to the icon. */
defineOptions({ inheritAttrs: false })

const { t } = useI18n()

const languageStore = useLanguageStore()
</script>

<template>
  <GlobeIcon class="shrink-0" v-bind="$attrs" />
  {{ t('common.language') }}
  <span class="ml-auto text-base font-normal text-muted-foreground">
    {{ LANGUAGE_NAMES[languageStore.current] }}
  </span>
</template>
