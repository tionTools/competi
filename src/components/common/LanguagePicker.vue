<script setup lang="ts">
import { ref } from 'vue'
import { useI18n } from 'vue-i18n'
import CheckIcon from '@/components/icons/CheckIcon.vue'
import ChevronIcon from '@/components/icons/ChevronIcon.vue'
import GlobeIcon from '@/components/icons/GlobeIcon.vue'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import { LANGUAGES, LANGUAGE_NAMES, type Language } from '@/lib/languages'
import { useLanguageStore } from '@/stores/language'

const { t } = useI18n()
const languageStore = useLanguageStore()
const isOpen = ref(false)

function choose(language: Language) {
  languageStore.choose(language)
  isOpen.value = false
}
</script>

<template>
  <Dialog v-model:open="isOpen">
    <DialogTrigger
      class="flex h-11 items-center gap-2 rounded-full border-[1.5px] border-foreground bg-background px-3.5 font-bold outline-offset-3 focus-visible:outline-3 focus-visible:outline-ring active:bg-accent"
    >
      <GlobeIcon class="size-5.5 shrink-0" />
      {{ LANGUAGE_NAMES[languageStore.current] }}
      <ChevronIcon class="size-4 shrink-0" />
    </DialogTrigger>
    <DialogContent class="gap-5 px-4 pt-6 pb-5" :aria-describedby="undefined">
      <DialogHeader>
        <DialogTitle>{{ t('language.title') }}</DialogTitle>
      </DialogHeader>
      <div class="grid gap-2.5">
        <button
          v-for="language in LANGUAGES"
          :key="language"
          type="button"
          class="flex min-h-14 items-center justify-between gap-3 rounded-lg border-[1.5px] px-4 text-left text-lg/tight font-bold outline-offset-3 focus-visible:outline-3 focus-visible:outline-ring active:bg-accent"
          :class="
            language === languageStore.current
              ? 'border-foreground bg-warning inset-ring inset-ring-foreground'
              : 'bg-card'
          "
          @click="choose(language)"
        >
          {{ LANGUAGE_NAMES[language] }}
          <span
            v-if="language === languageStore.current"
            class="grid size-7 shrink-0 place-items-center rounded-full bg-foreground text-white"
          >
            <CheckIcon class="size-4.5" />
          </span>
        </button>
      </div>
    </DialogContent>
  </Dialog>
</template>
