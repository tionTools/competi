<script setup lang="ts">
import { onMounted, onUnmounted, ref, useTemplateRef } from 'vue'
import { useI18n } from 'vue-i18n'
import { useRouter } from 'vue-router'
import { Button } from '@/components/ui/button'
import { createQrReader } from '@/lib/qrReader'

const READ_INTERVAL_MS = 150

const emit = defineEmits<{ found: [number: string]; giveUp: [] }>()

const { t } = useI18n()
const router = useRouter()
const video = useTemplateRef('video')
const state = ref<'starting' | 'scanning' | 'foreign' | 'denied' | 'failed'>('starting')

let stream: MediaStream | null = null
let timer: ReturnType<typeof setTimeout> | undefined
let hasLeft = false

/** Undefined for anything but a link to join a competition on this site. */
function competitionIn(text: string) {
  const { origin } = window.location
  if (!text.startsWith(`${origin}/`)) return undefined
  const { name, params } = router.resolve(text.slice(origin.length))
  return name === 'participant' && /^\d{4}$/.test(String(params.number))
    ? String(params.number)
    : undefined
}

function stop() {
  clearTimeout(timer)
  stream?.getTracks().forEach((track) => track.stop())
  stream = null
}

async function start() {
  state.value = 'starting'
  try {
    stream = await navigator.mediaDevices.getUserMedia({
      video: { facingMode: 'environment' },
    })
    if (hasLeft || !video.value) return stop()
    video.value.srcObject = stream
    await video.value.play()
    state.value = 'scanning'
    void read(createQrReader())
  } catch (error) {
    stop()
    const isDenied = error instanceof DOMException && error.name === 'NotAllowedError'
    state.value = isDenied ? 'denied' : 'failed'
  }
}

async function read(readFrom: ReturnType<typeof createQrReader>) {
  // A frame that can't be read is skipped: the next one comes at once.
  const text = video.value && (await readFrom(video.value).catch(() => undefined))
  if (hasLeft) return
  if (text) {
    const number = competitionIn(text)
    if (number) {
      stop()
      emit('found', number)
      return
    }
    state.value = 'foreign'
  }
  timer = setTimeout(() => read(readFrom), READ_INTERVAL_MS)
}

onMounted(start)
onUnmounted(() => {
  hasLeft = true
  stop()
})
</script>

<template>
  <div v-if="state === 'denied' || state === 'failed'" class="grid gap-4 text-center">
    <p v-if="state === 'denied'">
      {{ t('scanner.denied') }}
    </p>
    <p v-else>Couldn't start the camera.</p>
    <Button type="button" size="lg" @click="emit('giveUp')">{{ t('scanner.enterCode') }}</Button>
  </div>
  <div v-else class="grid gap-3 text-center">
    <video
      ref="video"
      muted
      playsinline
      class="aspect-square w-full rounded-xl bg-foreground object-cover"
    />
    <p class="min-h-6">
      <template v-if="state === 'starting'">Starting the camera…</template>
      <span v-else-if="state === 'foreign'" class="font-bold text-destructive">
        {{ t('scanner.foreign') }}
      </span>
    </p>
  </div>
</template>
