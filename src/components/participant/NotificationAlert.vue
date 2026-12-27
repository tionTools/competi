<script setup lang="ts">
import { Bell, LoaderCircle } from '@lucide/vue'
import { useEventListener } from '@vueuse/core'
import WarningDisclosure from '@/components/participant/common/WarningDisclosure.vue'
import { Button } from '@/components/participant/ui/button'
import { useNotificationSwitch } from '@/composables/useNotificationSwitch'
import { useNotificationStore } from '@/stores/notifications'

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
    title="Уведомления запрещены"
    :icon="Bell"
  >
    Разрешите их для этого сайта в настройках браузера, чтобы телефон позвал вас на матч.
  </WarningDisclosure>
  <WarningDisclosure
    v-else-if="notificationStore.isOffered"
    title="Включите уведомления"
    :icon="Bell"
  >
    <p>
      Телефон позовёт вас на матч, даже если страница закрыта. После нажатия браузер попросит
      подтверждение: выберите «Разрешить».
    </p>
    <Button
      type="button"
      class="mt-3 w-full"
      :disabled="notificationStore.isSaving"
      :aria-busy="notificationStore.isSaving"
      @click="enable"
    >
      <LoaderCircle v-if="notificationStore.isSaving" class="animate-spin" />
      <Bell v-else />
      Включить уведомления
    </Button>
  </WarningDisclosure>
</template>
