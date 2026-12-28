import { createApp } from 'vue'
import { createPinia } from 'pinia'

import App from './App.vue'
import { waitForFonts } from './lib/fonts'
import router from './router'
import './global.css'

const app = createApp(App)

app.use(createPinia())
app.use(router)

void waitForFonts().then(() => app.mount('#app'))
