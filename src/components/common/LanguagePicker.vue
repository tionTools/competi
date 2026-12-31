<script setup lang="ts">
import ChevronIcon from '@/components/icons/ChevronIcon.vue'
import GlobeIcon from '@/components/icons/GlobeIcon.vue'
import { DialogTrigger } from '@/components/ui/dialog'
import { LANGUAGE_NAMES } from '@/lib/languages'
import { useLanguageStore } from '@/stores/language'
import LanguageDialog from './LanguageDialog.vue'

const languageStore = useLanguageStore()
</script>

<template>
  <LanguageDialog>
    <DialogTrigger
      class="flex h-11 items-center gap-2 rounded-full border-[1.5px] border-foreground bg-background px-3.5 font-bold outline-offset-3 focus-visible:outline-3 focus-visible:outline-ring active:bg-accent"
    >
      <GlobeIcon class="size-5.5 shrink-0" />
      {{ LANGUAGE_NAMES[languageStore.current] }}
      <ChevronIcon class="size-4 shrink-0" />
    </DialogTrigger>
  </LanguageDialog>
</template>
