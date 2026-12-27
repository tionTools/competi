<script setup lang="ts">
import { LoaderCircle } from '@lucide/vue'
import { useEventListener } from '@vueuse/core'
import WarningDisclosure from '@/components/common/WarningDisclosure.vue'
import BellIcon from '@/components/icons/BellIcon.vue'
import { Button } from '@/components/ui/button'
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
    :icon="BellIcon"
  >
    Разрешите их для этого сайта в настройках браузера, чтобы телефон позвал вас на матч.
  </WarningDisclosure>
  <WarningDisclosure
    v-else-if="notificationStore.isOffered"
    title="Не пропустите свой матч!"
    :icon="BellIcon"
  >
    <p>Телефон позовёт вас, когда пора играть. Даже если вы закроете эту страницу.</p>
    <p class="mt-2">Когда появится запрос, нажмите «Разрешить».</p>
    <Button
      type="button"
      class="mt-3 w-full"
      :disabled="notificationStore.isSaving"
      :aria-busy="notificationStore.isSaving"
      @click="enable"
    >
      <LoaderCircle v-if="notificationStore.isSaving" class="animate-spin" />
      <BellIcon v-else />
      Включить уведомления
    </Button>
  </WarningDisclosure>
</template>
