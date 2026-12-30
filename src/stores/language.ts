import { useLocalStorage, usePreferredLanguages } from '@vueuse/core'
import { defineStore } from 'pinia'
import { computed } from 'vue'
import { isLanguage, matchLanguage, type Language } from '@/lib/languages'

export const useLanguageStore = defineStore('language', () => {
  /** Empty until the person chooses one themselves: until then the browser's language counts. */
  const chosen = useLocalStorage('language', '')
  const preferred = usePreferredLanguages()

  const current = computed<Language>(() =>
    isLanguage(chosen.value) ? chosen.value : matchLanguage(preferred.value),
  )

  function choose(language: Language) {
    chosen.value = language
  }

  return { current, choose }
})
