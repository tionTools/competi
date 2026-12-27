import { ref } from 'vue'

interface Notice {
  title: string
  description: string
}

// Shared by the whole app: PublicLayout draws the notice, so it survives a change of page.
const notice = ref<Notice>({ title: '', description: '' })
const isNoticeOpen = ref(false)

/** A new notice replaces the one on the screen. */
function showNotice(title: string, description: string) {
  notice.value = { title, description }
  isNoticeOpen.value = true
}

function closeNotice() {
  isNoticeOpen.value = false
}

export const useNotice = () => ({ notice, isNoticeOpen, showNotice, closeNotice })
