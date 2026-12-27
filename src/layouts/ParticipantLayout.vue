<script setup lang="ts">
import { useEventListener } from '@vueuse/core'
import { onUnmounted, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import finishFlag from '@/assets/finish-flag.svg'
import { useNotice } from '@/composables/useNotice'
import { useScreenAwake } from '@/composables/useScreenAwake'
import { playSound, unlockSounds, type Sound } from '@/lib/sounds'
import { useParticipantStore } from '@/stores/participant'

const participantStore = useParticipantStore()
const route = useRoute()
const router = useRouter()
const { showNotice, closeNotice } = useNotice()

participantStore.open()
useScreenAwake(() => !!participantStore.participation)
useEventListener(window, ['click', 'keydown'], unlockSounds, { capture: true })
onUnmounted(() => {
  // The notice about the ending stays: it is read on the home page.
  if (!participantStore.ending) closeNotice()
  participantStore.close()
})

/** What has happened is told by the status card at the top of the page. */
function call(sound: Sound) {
  window.scrollTo({ top: 0 })
  playSound(sound)
}

watch(
  () => participantStore.participation?.isConfirmed,
  (isConfirmed, wasConfirmed) => {
    if (isConfirmed && wasConfirmed === false) call('confirmed')
  },
)

watch(
  () => participantStore.participation,
  (current, previous) => {
    if (!current || !previous) return
    const before = new Map(previous.matches.map((match) => [`${match.game}-${match.match}`, match]))
    const news = current.matches.filter(({ game, match, table }) => {
      const known = before.get(`${game}-${match}`)
      return !known || (known.table === null && table !== null)
    })
    if (news.length === 0) return

    const isCalled = news.some(({ table }) => table !== null)
    // An older summons must not hide the table they are called to.
    if (isCalled) participantStore.dismissSummons()
    call(isCalled ? 'match' : 'prepare')
  },
)

watch(
  () => participantStore.summons,
  (summons) => {
    if (summons) call('summon')
  },
)

watch(
  () => participantStore.ending,
  (ending) => {
    if (!ending) return
    // The link leads to another competition: an old one that is over must not get in the way.
    if (ending.competition !== route.params.number) {
      participantStore.ending = null
      return
    }
    const { reason } = ending
    if (reason === 'finished') {
      showNotice({
        title: 'Турнир завершён',
        description: 'Вы можете присоединиться к другому турниру или создать свой.',
        picture: finishFlag,
        closeLabel: 'На главную',
      })
      playSound('finished')
    }
    if (reason === 'removed') {
      showNotice({ title: 'Вы больше не участвуете', description: 'Вас удалили из турнира.' })
    }
    router.replace({ name: 'home' })
  },
)
</script>

<template>
  <RouterView />
</template>
