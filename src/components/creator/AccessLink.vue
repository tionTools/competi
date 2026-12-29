<script setup lang="ts">
import { useIntervalFn } from '@vueuse/core'
import { renderSVG } from 'uqr'
import { computed, ref } from 'vue'
import { useRouter } from 'vue-router'
import WarningMessage from '@/components/common/WarningMessage.vue'
import LinkIcon from '@/components/icons/LinkIcon.vue'
import { Button } from '@/components/ui/button'
import { toast } from '@/lib/toasts'
import { useCreatorStore } from '@/stores/creator'
import { accessHash } from './access'

/** As long as the server keeps it: back/src/state/competitions.ts. */
const LIFETIME_MS = 10 * 60_000

const props = defineProps<{ number: string }>()

const creatorStore = useCreatorStore()
const router = useRouter()
const token = ref<string>()
const hasFailed = ref(false)

const link = computed(() => {
  if (!token.value) return undefined
  const hash = accessHash({ number: props.number, token: token.value })
  return new URL(router.resolve({ name: 'creator', hash }).href, window.location.origin).href
})
const image = computed(
  () =>
    link.value && `data:image/svg+xml,${encodeURIComponent(renderSVG(link.value, { border: 2 }))}`,
)

async function renew() {
  hasFailed.value = false
  token.value = undefined
  try {
    token.value = await creatorStore.shareAccess()
  } catch {
    hasFailed.value = true
  }
}

useIntervalFn(renew, LIFETIME_MS, { immediateCallback: true })

async function copyLink() {
  if (!link.value) return
  try {
    await navigator.clipboard.writeText(link.value)
    toast.success('Ссылка скопирована')
  } catch {
    toast.error("Couldn't copy the link")
  }
}
</script>

<template>
  <div v-if="hasFailed" class="grid grid-cols-1 gap-4 text-center">
    <p role="alert" class="font-bold text-destructive">
      Couldn't create the link. Check your connection and try again.
    </p>
    <Button type="button" size="lg" @click="renew">Try again</Button>
  </div>
  <div v-else class="grid grid-cols-1 gap-4">
    <img
      v-if="image"
      :src="image"
      alt="QR-код со ссылкой на управление турниром"
      class="mx-auto aspect-square w-full max-w-64"
    />
    <p
      v-else
      role="status"
      class="mx-auto grid aspect-square w-full max-w-64 place-items-center text-muted-foreground"
    >
      Creating the link…
    </p>
    <WarningMessage title="Не показывайте участникам">
      Кто откроет ссылку, сможет управлять турниром. Она сработает один раз в течение 10 минут.
    </WarningMessage>
    <Button type="button" size="lg" :disabled="!link" @click="copyLink">
      <LinkIcon class="size-5.5" />
      Скопировать ссылку
    </Button>
  </div>
</template>
