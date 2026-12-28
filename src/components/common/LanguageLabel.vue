<script setup lang="ts">
import GlobeIcon from '@/components/icons/GlobeIcon.vue'

/** Attributes go to the icon. */
defineOptions({ inheritAttrs: false })
</script>

<template>
  <GlobeIcon class="shrink-0" v-bind="$attrs" />
  Язык
  <span class="ml-auto flex items-center gap-2 text-base font-normal text-muted-foreground">
    Русский
    <span class="rounded-sm bg-muted px-2 py-0.5 text-sm font-bold">Скоро</span>
  </span>
</template>
