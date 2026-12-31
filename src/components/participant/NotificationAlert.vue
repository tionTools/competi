<script setup lang="ts">
import { useI18n } from 'vue-i18n'
import { LoaderCircle } from '@lucide/vue'
import { useEventListener } from '@vueuse/core'
import WarningDisclosure from '@/components/common/WarningDisclosure.vue'
import BellIcon from '@/components/icons/BellIcon.vue'
import { Button } from '@/components/ui/button'
import { useNotificationSwitch } from '@/composables/useNotificationSwitch'
import { useNotificationStore } from '@/stores/notifications'

const { t } = useI18n()

const notificationStore = useNotificationStore()
const { enable } = useNotificationSwitch()

void notificationStore.sync()
useEventListener(document, 'visibilitychange', () => {
  if (document.visibilityState === 'visible') void notificationStore.sync()
})
</script>

<template>
  <WarningDisclosure
    v-if="notificationStore.isOffered && notificationStore.isDenied"
    :title="t('notifications.deniedTitle')"
    :icon="BellIcon"
  >
    {{ t('notifications.denied') }}
  </WarningDisclosure>
  <WarningDisclosure
    v-else-if="notificationStore.isOffered"
    :title="t('notifications.offerTitle')"
    :icon="BellIcon"
  >
    <p>{{ t('notifications.offer') }}</p>
    <p class="mt-2">{{ t('notifications.prompt') }}</p>
    <Button
      type="button"
      class="mt-3 w-full"
      :disabled="notificationStore.isSaving"
      @click="enable"
    >
      <LoaderCircle v-if="notificationStore.isSaving" class="animate-spin" />
      <BellIcon v-else />
      {{ t('notifications.turnOn') }}
    </Button>
  </WarningDisclosure>
</template>
