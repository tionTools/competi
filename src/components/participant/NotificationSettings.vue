<script setup lang="ts">
import { Bell, BellRing } from '@lucide/vue'
import { useEventListener } from '@vueuse/core'
import { onMounted, ref } from 'vue'
import { Button } from '@/components/ui/button'
import { createPushSubscription, findPushSubscription, isPushSupported } from '@/lib/push'
import { useParticipantStore } from '@/stores/participant'

const props = defineProps<{ isEnabled: boolean }>()

const participantStore = useParticipantStore()

/** Null until the server has given it, and for good when it can't send notifications. */
const key = ref<string | null>(null)
const isDenied = ref(false)
const isSaving = ref(false)
const failure = ref('')

/** The browser decides: notifications can also be turned off in its settings. */
async function sync() {
  if (!isPushSupported() || isSaving.value) return
  isDenied.value = Notification.permission === 'denied'
  try {
    key.value ??= await participantStore.getPushKey()
    if (!key.value) return
    const subscription = await findPushSubscription()
    if (isSaving.value) return
    if (subscription && !props.isEnabled) await participantStore.subscribe(subscription)
    if (!subscription && props.isEnabled) await participantStore.unsubscribe()
  } catch {
    // It is checked again when the visitor comes back to the page.
  }
}

onMounted(sync)
useEventListener(document, 'visibilitychange', () => {
  if (document.visibilityState === 'visible') void sync()
})

async function save(change: () => Promise<void>, failureText: string) {
  isSaving.value = true
  failure.value = ''
  try {
    await change()
  } catch {
    failure.value = failureText
  } finally {
    isSaving.value = false
  }
}

const enable = () =>
  save(async () => {
    const permission = await Notification.requestPermission()
    isDenied.value = permission === 'denied'
    if (permission !== 'granted' || !key.value) return
    await participantStore.subscribe(await createPushSubscription(key.value))
  }, "Couldn't turn on notifications. Check your connection and try again.")

const disable = () =>
  save(async () => {
    await (await findPushSubscription())?.unsubscribe()
    await participantStore.unsubscribe()
  }, "Couldn't turn off notifications. Check your connection and try again.")
</script>

<template>
  <section v-if="isEnabled || key" class="grid gap-3 rounded-xl border p-4 text-center">
    <template v-if="isEnabled">
      <p class="flex items-center justify-center gap-2 text-sm text-muted-foreground">
        <BellRing class="size-4 shrink-0" />
        Уведомления включены
      </p>
      <Button type="button" variant="outline" :disabled="isSaving" @click="disable">
        Отключить
      </Button>
    </template>
    <template v-else>
      <p class="text-sm text-muted-foreground">
        {{
          isDenied
            ? 'Уведомления запрещены. Разрешите их для этого сайта в настройках браузера.'
            : 'Телефон позовёт вас на матч, даже если страница закрыта.'
        }}
      </p>
      <Button v-if="!isDenied" type="button" variant="outline" :disabled="isSaving" @click="enable">
        <Bell />
        Включить уведомления
      </Button>
    </template>
    <p v-if="failure" role="alert" class="text-sm text-destructive">{{ failure }}</p>
  </section>
</template>
