/** Each language is named in itself, so that everyone recognises their own. */
export const LANGUAGE_NAMES = {
  de: 'Deutsch',
  en: 'English',
  ro: 'Română',
  ru: 'Русский',
  uk: 'Українська',
  zh: '中文',
}

export type Language = keyof typeof LANGUAGE_NAMES

export const LANGUAGES = Object.keys(LANGUAGE_NAMES) as Language[]

/** When the browser asks only for languages the app doesn't have. */
const FALLBACK: Language = 'en'

export const isLanguage = (value: string): value is Language =>
  LANGUAGES.some((language) => language === value)

/** `preferred` is the browser's list, the most wanted first: "de-AT" counts as "de". */
export const matchLanguage = (preferred: readonly string[]) =>
  preferred.map((tag) => tag.toLowerCase().split('-')[0] ?? '').find(isLanguage) ?? FALLBACK
