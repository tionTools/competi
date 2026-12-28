import { createApp } from 'vue'
import { createPinia } from 'pinia'

import App from './App.vue'
import { waitForFonts } from './lib/fonts'
import { listenForInstallPrompt } from './lib/install'
import router from './router'
import './global.css'

listenForInstallPrompt()

const app = createApp(App)

app.use(createPinia())
app.use(router)

void waitForFonts().then(() => app.mount('#app'))
