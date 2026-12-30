<script setup lang="ts">
import { LoaderCircle } from '@lucide/vue'
import { until } from '@vueuse/core'
import { onUnmounted, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { useRouter } from 'vue-router'
import logo from '@/assets/logo.svg'
import LanguagePicker from '@/components/common/LanguagePicker.vue'
import DownloadIcon from '@/components/icons/DownloadIcon.vue'
import NextIcon from '@/components/icons/NextIcon.vue'
import QrIcon from '@/components/icons/QrIcon.vue'
import NumberDialog from '@/components/participant/NumberDialog.vue'
import QrScannerDialog from '@/components/participant/QrScannerDialog.vue'
import { Button } from '@/components/ui/button'
import { canInstall, install } from '@/lib/install'
import { canReadQrCodes } from '@/lib/qrReader'
import { useCreatorStore } from '@/stores/creator'
import { useParticipantStore } from '@/stores/participant'

const ANSWER_TIMEOUT_MS = 5000

const { t } = useI18n()
const creatorStore = useCreatorStore()
const participantStore = useParticipantStore()
const router = useRouter()
const isEnteringNumber = ref(false)
const isScanning = ref(false)

const isChecking = ref(false)
let hasLeft = false
onUnmounted(() => (hasLeft = true))

/** The saved competition may have ended meanwhile: then they are here for another one. */
async function participate() {
  if (participantStore.credentials) {
    isChecking.value = true
    participantStore.open()
    await until(() => participantStore.isRestoring).toBe(false, { timeout: ANSWER_TIMEOUT_MS })
    if (hasLeft) return
    isChecking.value = false
  }

  // Still saved without an answer too: their page shows that there is no connection.
  const current = participantStore.credentials?.competition
  if (current) {
    router.push({ name: 'participant', params: { number: current } })
    return
  }
  participantStore.close()
  isEnteringNumber.value = true
}
</script>

<template>
  <div class="-my-6 grid flex-1 auto-rows-fr text-center">
    <div class="grid grid-rows-[auto_1fr] place-items-center band-primary pt-3 pb-6">
      <div class="justify-self-end"><LanguagePicker /></div>
      <img
        :src="logo"
        alt=""
        width="1498"
        height="925"
        fetchpriority="high"
        class="h-auto w-[min(17.5rem,42svh)]"
      />
    </div>
    <div class="grid content-end gap-2 pt-4 pb-7">
      <h1 class="heading text-[1.8125rem]">{{ t('home.title') }}</h1>
      <p class="text-lg/[1.39] text-balance">
        {{ t('home.text') }}
      </p>
    </div>
    <div class="grid grid-cols-1 content-start gap-5 pb-6">
      <div class="flex gap-2">
        <Button
          type="button"
          size="lg"
          class="min-w-0 flex-1 max-[23rem]:has-[>[data-icon=end]]:pr-12 max-[23rem]:has-[>[data-icon=end]]:pl-4"
          :disabled="isChecking"
          @click="participate"
        >
          {{ t(participantStore.credentials ? 'home.backToCompetition' : 'home.enterCode') }}
          <LoaderCircle v-if="isChecking" data-icon="end" class="size-6 animate-spin" />
          <NextIcon v-else data-icon="end" class="size-6" />
        </Button>
        <Button
          v-if="canReadQrCodes && !participantStore.credentials"
          type="button"
          variant="outline"
          size="icon"
          class="size-14 rounded-lg"
          @click="isScanning = true"
        >
          <QrIcon class="size-7" />
        </Button>
      </div>
      <p class="text-muted-foreground">
        {{ t('home.invitation') }}
        <RouterLink
          :to="{ name: 'creator' }"
          class="ml-1 inline-block py-2.5 font-bold text-foreground underline underline-offset-6"
          >{{ t(creatorStore.credentials ? 'home.backToManaging' : 'home.create') }}</RouterLink
        >
      </p>
      <Button v-if="canInstall()" type="button" variant="outline" @click="install">
        <DownloadIcon data-icon="start" class="size-5" />
        {{ t('home.install') }}
      </Button>
    </div>
    <NumberDialog v-model:open="isEnteringNumber" />
    <QrScannerDialog v-model:open="isScanning" @give-up="isEnteringNumber = true" />
  </div>
</template>
