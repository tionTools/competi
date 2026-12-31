<script setup lang="ts">
import { useEventListener } from '@vueuse/core'
import { onBeforeUnmount, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import { useRoute, useRouter } from 'vue-router'
import finishFlag from '@/assets/finish-flag.svg'
import { useNotice } from '@/composables/useNotice'
import { useScreenAwake } from '@/composables/useScreenAwake'
import { playSound, unlockSounds, type Sound } from '@/lib/sounds'
import { useParticipantStore } from '@/stores/participant'
import { useRoleStore } from '@/stores/role'

const { t } = useI18n()

const participantStore = useParticipantStore()
const roleStore = useRoleStore()
const route = useRoute()
const router = useRouter()
const { showNotice, closeNotice } = useNotice()

participantStore.open()
useScreenAwake(() => !!participantStore.participation)
useEventListener(window, ['click', 'keydown'], unlockSounds, { capture: true })
// Not `onUnmounted`: by then the creator's page has opened its own connection.
onBeforeUnmount(() => {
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
  () => !!participantStore.participation,
  (isOpen) => {
    if (isOpen) roleStore.remember('participant')
  },
)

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

    call(news.some(({ table }) => table !== null) ? 'match' : 'prepare')
  },
)

watch(
  () => participantStore.participation,
  (current, previous) => {
    const sentAt = current?.summons?.sentAt
    if (previous && sentAt && sentAt !== previous.summons?.sentAt) call('summon')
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
        title: t('joinForm.finished'),
        description: t('participation.finishedText'),
        picture: finishFlag,
        closeLabel: t('joinForm.home'),
      })
      playSound('finished')
    }
    if (reason === 'removed') {
      showNotice({
        title: t('participation.removedTitle'),
        description: t('participation.removedText'),
      })
    }
    router.replace({ name: 'home' })
  },
)
</script>

<template>
  <RouterView />
</template>
