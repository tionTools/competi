import { ref } from 'vue'

interface Notice {
  title: string
  description: string
  picture?: string
  /** "Понятно" by default. */
  closeLabel?: string
}

// Shared by the whole app: App.vue draws the notice, so it survives a change of page.
const notice = ref<Notice>({ title: '', description: '' })
const isNoticeOpen = ref(false)

/** A new notice replaces the one on the screen. */
function showNotice(shown: Notice) {
  notice.value = shown
  isNoticeOpen.value = true
}

function closeNotice() {
  isNoticeOpen.value = false
}

export const useNotice = () => ({ notice, isNoticeOpen, showNotice, closeNotice })
