import { watch } from 'vue'
import { createI18n } from 'vue-i18n'
import type { Language } from '@/lib/languages'
import { toast } from '@/lib/toasts'
import type { Messages } from './messages/ru'

/** One file per language, loaded only when that language is needed. */
const LOADERS: Record<Language, () => Promise<{ default: Messages }>> = {
  de: () => import('./messages/de'),
  en: () => import('./messages/en'),
  ro: () => import('./messages/ro'),
  ru: () => import('./messages/ru'),
  uk: () => import('./messages/uk'),
  zh: () => import('./messages/zh'),
}

export const i18n = createI18n({ legacy: false, locale: '', messages: {} })

const loaded = new Set<Language>()

async function load(language: Language) {
  if (loaded.has(language)) return
  i18n.global.setLocaleMessage(language, (await LOADERS[language]()).default)
  loaded.add(language)
}

function show(language: Language) {
  i18n.global.locale.value = language
  document.documentElement.lang = language
}

/** Resolves when the first language can be shown. Until a new one has loaded, the old one stays. */
export async function followLanguage(current: () => Language) {
  watch(current, async (language) => {
    try {
      await load(language)
      if (language === current()) show(language)
    } catch {
      toast.error("Couldn't load the language. Check your connection.")
    }
  })
  const language = current()
  await load(language)
  show(language)
}
