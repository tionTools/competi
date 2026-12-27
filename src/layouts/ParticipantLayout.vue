<script setup lang="ts">
import { useEventListener } from '@vueuse/core'
import { onUnmounted, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { participantLabel } from '@/components/common/labels'
import { PLACE_LABELS } from '@/components/common/sports'
import { summonsLabel } from '@/components/common/summons'
import { useNotice } from '@/composables/useNotice'
import { useScreenAwake } from '@/composables/useScreenAwake'
import { playSound, unlockSounds } from '@/lib/sounds'
import { useParticipantStore } from '@/stores/participant'
import type { ParticipantMatch } from '@/types/shared/participation'

const participantStore = useParticipantStore()
const route = useRoute()
const router = useRouter()
const { notice, showNotice, closeNotice } = useNotice()

participantStore.open()
useScreenAwake(() => !!participantStore.participation)
useEventListener(window, ['click', 'keydown'], unlockSounds, { capture: true })
onUnmounted(() => {
  // The notice about the ending stays: it is read on the home page.
  if (!participantStore.ending) closeNotice()
  participantStore.close()
})

watch(
  () => participantStore.participation?.isConfirmed,
  (isConfirmed, wasConfirmed) => {
    if (isConfirmed === false) {
      showNotice('Ожидайте', 'Скоро вас примут в соревнование. Здесь появится сообщение.')
    }
    if (isConfirmed && wasConfirmed === false) {
      showNotice('Вы участвуете', 'Вас приняли в соревнование. Оно скоро начнётся.')
      playSound('confirmed')
    }
  },
)

watch(
  () => participantStore.participation,
  (current, previous) => {
    if (!current || !previous) return
    const before = new Map(previous.matches.map((match) => [`${match.game}-${match.match}`, match]))
    const isNews = ({ game, match, table }: ParticipantMatch) => {
      const known = before.get(`${game}-${match}`)
      return !known || (known.table === null && table !== null)
    }
    const place = PLACE_LABELS[current.sport].one
    // Another number of the same table is no news, but the call on the screen must not mislead.
    for (const { game, match, table } of current.matches) {
      const known = before.get(`${game}-${match}`)
      if (known?.table && table && notice.value.title === `${place} ${known.table}`) {
        notice.value = { ...notice.value, title: `${place} ${table}` }
        break
      }
    }
    const news = current.matches.filter(isNews)
    const match = news.find(({ table }) => table !== null) ?? news[0]
    if (!match) return

    const opponents = match.opponents.map(participantLabel).join(' и ')
    if (match.table === null) {
      showNotice('Приготовьтесь', `Скоро ваш матч. Против вас: ${opponents}.`)
      playSound('prepare')
    } else {
      showNotice(`${place} ${match.table}`, `Начинается ваш матч. Против вас: ${opponents}.`)
      playSound('match')
    }
  },
)

watch(
  () => participantStore.summons,
  (summons) => {
    const sport = participantStore.participation?.sport
    if (!summons || !sport) return
    showNotice(summonsLabel(summons, sport), 'Вас ждут.')
    playSound('summon')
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
      showNotice('Соревнование завершено', 'Вернуться в него уже нельзя.')
      playSound('finished')
    }
    if (reason === 'removed') {
      showNotice('Вы больше не участвуете', 'Вас удалили из соревнования.')
    }
    if (reason === 'left') closeNotice()
    router.replace({ name: 'home' })
  },
)
</script>

<template>
  <RouterView />
</template>
