import { setup, type Preview } from '@storybook/vue3-vite'
import { createPinia } from 'pinia'
import { createMemoryHistory, createRouter } from 'vue-router'
import { Toaster } from '@/components/ui/toast'
import { followLanguage, i18n } from '@/i18n'
import { LANGUAGE_NAMES } from '@/lib/languages'
import { useLanguageStore } from '@/stores/language'
import '@/global.css'

const pinia = createPinia()
const languageStore = useLanguageStore(pinia)
const Empty = { render: () => null }
const router = createRouter({
  history: createMemoryHistory(),
  routes: [{ path: '/:path(.*)*', name: 'home', component: Empty }],
})

setup((app) => {
  app.use(pinia)
  app.use(router)
  app.use(i18n)
})

let ready: Promise<void> | undefined

const preview: Preview = {
  globalTypes: {
    language: {
      description: 'Язык',
      toolbar: {
        icon: 'globe',
        dynamicTitle: true,
        items: Object.entries(LANGUAGE_NAMES).map(([value, title]) => ({ value, title })),
      },
    },
  },
  initialGlobals: { language: 'ru', viewport: { value: 'phone' } },
  parameters: {
    layout: 'fullscreen',
    controls: { disable: true },
    actions: { disable: true },
    options: {
      storySort: {
        order: [
          'Кнопки',
          'Поля',
          'Выбор',
          'Списки',
          'Диалоги',
          'Меню',
          'Вкладки',
          'Сообщения',
          'Имена и значки',
          'Загрузка',
          'Участник',
        ],
      },
    },
    viewport: {
      options: {
        phone: { name: 'Телефон', styles: { width: '390px', height: '844px' }, type: 'mobile' },
        small: { name: 'Узкий', styles: { width: '320px', height: '640px' }, type: 'mobile' },
        full: { name: 'Во всю ширину', styles: { width: '100%', height: '100%' }, type: 'desktop' },
      },
    },
  },
  loaders: [
    async ({ globals }) => {
      languageStore.choose(globals.language)
      await (ready ??= followLanguage(() => languageStore.current))
    },
  ],
  decorators: [
    // `isWide` is for components side by side, wider than a phone.
    (_, { parameters }) => ({
      components: { Toaster },
      template: `
        <main class="relative isolate grid gap-6 py-6 ${parameters.isWide ? 'w-max px-5' : 'container overflow-x-clip'}"><story /></main>
        <Teleport to="body"><Toaster /></Teleport>
      `,
    }),
  ],
}

export default preview
