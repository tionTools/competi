import { createApp } from 'vue'
import { createPinia } from 'pinia'

import App from './App.vue'
import { followLanguage, i18n } from './i18n'
import { waitForFonts } from './lib/fonts'
import { listenForInstallPrompt } from './lib/install'
import { followNotifications } from './lib/openedNotification'
import router from './router'
import { useLanguageStore } from './stores/language'
import './global.css'

listenForInstallPrompt()

const app = createApp(App)

app.use(createPinia())
app.use(router)
app.use(i18n)

const languageStore = useLanguageStore()

void Promise.all([
  followLanguage(() => languageStore.current),
  waitForFonts(languageStore.current),
  followNotifications((path) => router.replace(path)),
]).then(() => app.mount('#app'))
