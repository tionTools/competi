<script setup lang="ts">
import { until, useEventListener } from '@vueuse/core'
import { computed, onBeforeUnmount, ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import { useRoute, useRouter } from 'vue-router'
import BackHeader from '@/components/common/BackHeader.vue'
import SportRulesProvider from '@/components/common/SportRulesProvider.vue'
import WarningDisclosure from '@/components/common/WarningDisclosure.vue'
import { parseAccessHash } from '@/components/creator/access'
import CompetitionOverview from '@/components/creator/CompetitionOverview.vue'
import SettingsForm from '@/components/creator/SettingsForm.vue'
import { ConfirmDialog } from '@/components/ui/confirm-dialog'
import { toast } from '@/lib/toasts'
import { playSound, unlockSounds } from '@/lib/sounds'
import { useCreatorStore } from '@/stores/creator'
import { useRoleStore } from '@/stores/role'
import type { CreatorAccess, NewCompetition } from '@/types/shared/competition'

const ANSWER_TIMEOUT_MS = 5000
const CONNECTION_FAILURE = "Couldn't open the competition. Check your connection and try again."

const { t } = useI18n()
const creatorStore = useCreatorStore()
const roleStore = useRoleStore()
const route = useRoute()
const router = useRouter()

/** The competition a link is opening. */
const openingNumber = ref<string>()
/** Waits for the creator's consent: this device already runs another competition. */
const offeredAccess = ref<CreatorAccess>()
const isAsking = ref(false)

/** Known before the server answers, so the page is not created anew when it does. */
const number = computed(
  () => creatorStore.competition?.number ?? creatorStore.credentials?.number ?? openingNumber.value,
)

creatorStore.open()
// Not `onUnmounted`: by then the participant's page has opened its own connection.
onBeforeUnmount(() => creatorStore.close())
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
  () => !!creatorStore.competition,
  (isOpen) => {
    if (isOpen) roleStore.remember('creator')
  },
)

watch(
  () => creatorStore.isFinished,
  (isFinished) => {
    if (isFinished) toast.success(t('newCompetition.previousFinished'))
  },
)

// The link may also be opened in a tab that is already here: then only the hash changes.
watch(
  () => route.hash,
  (hash) => {
    const access = parseAccessHash(hash)
    if (!access) return
    void router.replace({ name: 'creator' })
    void receiveAccess(access)
  },
  { immediate: true },
)

async function receiveAccess(access: CreatorAccess) {
  openingNumber.value = access.number
  await until(() => creatorStore.isRestoring).toBe(false, { timeout: ANSWER_TIMEOUT_MS })
  const current = creatorStore.competition?.number
  // Without an answer it isn't known whether there is a competition to lose.
  if (creatorStore.isRestoring) toast.error(CONNECTION_FAILURE)
  else if (!current) await takeAccess(access)
  else if (current !== access.number) {
    offeredAccess.value = access
    isAsking.value = true
  }
  openingNumber.value = undefined
}

async function takeAccess(access: CreatorAccess) {
  try {
    if (await creatorStore.takeAccess(access)) return
    toast.error(t('access.used'))
  } catch {
    toast.error(CONNECTION_FAILURE)
  }
}

async function create(input: NewCompetition) {
  if (await creatorStore.create(input)) return
  return t('newCompetition.tooMany')
}
</script>

<template>
  <SportRulesProvider v-if="number" :key="number" :sport="creatorStore.competition?.sport">
    <CompetitionOverview :number="number" :competition="creatorStore.competition" />
  </SportRulesProvider>
  <SettingsForm
    v-else
    :save="create"
    :submit-label="t('newCompetition.create')"
    failure-message="Couldn't create the competition."
  >
    <template #header>
      <BackHeader :title="t('newCompetition.title')" />
    </template>
    <template #warning>
      <WarningDisclosure :title="t('newCompetition.warningTitle')" is-open>
        {{ t('newCompetition.warning') }}
      </WarningDisclosure>
    </template>
  </SettingsForm>
  <ConfirmDialog
    v-model:open="isAsking"
    :title="t('access.title')"
    :description="t('access.description', { number: creatorStore.competition?.number ?? '' })"
    :warning="t('access.warning')"
    :cancel-label="t('access.cancel')"
    :confirm-label="t('access.confirm')"
    @confirm="offeredAccess && takeAccess(offeredAccess)"
  />
</template>
