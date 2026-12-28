<script setup lang="ts">
import { Link, QrCode, UserRoundPlus, UserRoundX } from '@lucide/vue'
import { useClipboard } from '@vueuse/core'
import { computed, ref } from 'vue'
import { useRouter } from 'vue-router'
import { Button } from '@/components/ui/button'
import { toast } from '@/lib/toasts'
import { useCreatorStore } from '@/stores/creator'
import QrCodeDialog from './QrCodeDialog.vue'

const props = defineProps<{ number: string; isJoinClosed: boolean }>()

const creatorStore = useCreatorStore()
const router = useRouter()
const { copy, copied } = useClipboard({ legacy: true })
const isShowingCode = ref(false)

const link = computed(() => {
  const { href } = router.resolve({ name: 'participant', params: { number: props.number } })
  return new URL(href, window.location.origin).href
})

async function copyLink() {
  await copy(link.value).catch(() => {})
  if (copied.value) toast.success('Ссылка скопирована')
  else toast.error("Couldn't copy the link")
}
</script>

<template>
  <section
    class="grid gap-2 rounded-xl border p-6 text-center"
    :class="{ 'bg-muted': isJoinClosed }"
  >
    <h2 class="text-sm text-muted-foreground">Номер соревнования</h2>
    <p
      class="text-6xl font-bold tracking-widest tabular-nums"
      :class="{ 'text-muted-foreground/50': isJoinClosed }"
    >
      {{ number }}
    </p>
    <p class="text-sm text-muted-foreground">
      {{ isJoinClosed ? 'Приём участников закрыт' : 'Назовите его участникам' }}
    </p>
    <div class="mt-2 flex justify-center gap-3">
      <Button
        type="button"
        variant="outline"
        size="icon"
        :aria-label="isJoinClosed ? 'Открыть приём участников' : 'Закрыть приём участников'"
        @click="creatorStore.setJoinClosed(!isJoinClosed)"
      >
        <component :is="isJoinClosed ? UserRoundPlus : UserRoundX" />
      </Button>
      <Button
        type="button"
        variant="outline"
        size="icon"
        aria-label="Скопировать ссылку"
        :disabled="isJoinClosed"
        @click="copyLink"
      >
        <Link />
      </Button>
      <Button
        type="button"
        variant="outline"
        size="icon"
        aria-label="Показать QR-код"
        :disabled="isJoinClosed"
        @click="isShowingCode = true"
      >
        <QrCode />
      </Button>
    </div>
    <QrCodeDialog v-model:open="isShowingCode" :link="link" :number="number" />
  </section>
</template>
