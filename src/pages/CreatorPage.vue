<script setup lang="ts">
import { useEventListener } from '@vueuse/core'
import { onUnmounted, watch } from 'vue'
import BackHeader from '@/components/common/BackHeader.vue'
import SportRulesProvider from '@/components/common/SportRulesProvider.vue'
import WarningDisclosure from '@/components/common/WarningDisclosure.vue'
import CompetitionOverview from '@/components/creator/CompetitionOverview.vue'
import SettingsForm from '@/components/creator/SettingsForm.vue'
import { toast } from '@/lib/toasts'
import { playSound, unlockSounds } from '@/lib/sounds'
import { useCreatorStore } from '@/stores/creator'
import type { NewCompetition } from '@/types/shared/competition'

const creatorStore = useCreatorStore()

creatorStore.open()
onUnmounted(() => creatorStore.close())
useEventListener(window, ['click', 'keydown'], unlockSounds, { capture: true })

watch(
  () => creatorStore.competition,
  (current, previous) => {
    if (!current || !previous || !creatorStore.isJoinSoundOn) return
    const known = new Set(previous.participants.map(({ number }) => number))
    const hasNew = current.participants.some((p) => !p.isConfirmed && !known.has(p.number))
    if (hasNew) playSound('joined')
  },
)

watch(
  () => creatorStore.isFinished,
  (isFinished) => {
    if (isFinished) toast.success('Прошлый турнир завершён')
  },
)

async function create(input: NewCompetition) {
  if (await creatorStore.create(input)) return
  return 'Из вашей сети уже создано пять турниров, и все они идут. Завершите один из них или попробуйте позже.'
}
</script>

<template>
  <SportRulesProvider
    v-if="creatorStore.competition"
    :key="creatorStore.competition.number"
    :sport="creatorStore.competition.sport"
  >
    <CompetitionOverview :competition="creatorStore.competition" />
  </SportRulesProvider>
  <p v-else-if="creatorStore.isRestoring" role="status" class="text-muted-foreground">
    Connecting to the competition…
  </p>
  <SettingsForm
    v-else
    :save="create"
    submit-label="Создать турнир"
    failure-message="Couldn't create the competition."
  >
    <template #header>
      <BackHeader title="Новый турнир" />
    </template>
    <template #warning>
      <WarningDisclosure title="Управление доступно только здесь" is-open>
        Возвращайтесь к турниру с этого устройства и в этом же браузере. Если очистить данные сайта,
        доступ к управлению пропадёт.
      </WarningDisclosure>
    </template>
  </SettingsForm>
</template>
