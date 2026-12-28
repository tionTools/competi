<script setup lang="ts">
import { useClipboard } from '@vueuse/core'
import { computed, ref } from 'vue'
import { useRouter } from 'vue-router'
import LinkIcon from '@/components/icons/LinkIcon.vue'
import LockIcon from '@/components/icons/LockIcon.vue'
import QrIcon from '@/components/icons/QrIcon.vue'
import UnlockIcon from '@/components/icons/UnlockIcon.vue'
import { Button } from '@/components/ui/button'
import { toast } from '@/lib/toasts'
import { useCreatorStore } from '@/stores/creator'
import QrCodeDialog from './QrCodeDialog.vue'

const props = defineProps<{ number: string; isJoinClosed: boolean; isFull: boolean }>()

const SHARE_BUTTON =
  'border-input disabled:border-input/50 disabled:bg-transparent disabled:text-muted-foreground/60'

const creatorStore = useCreatorStore()
const router = useRouter()
const { copy, copied } = useClipboard({ legacy: true })
const isShowingCode = ref(false)

const hint = computed(() => {
  if (props.isJoinClosed) return 'Приём участников закрыт'
  return props.isFull ? 'Сейчас войти нельзя' : 'Назовите код участникам'
})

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
    class="rounded-xl border px-3.5 pt-3 pb-3.5 max-[369px]:px-2.5"
    :class="isJoinClosed ? 'bg-muted' : 'bg-card'"
  >
    <div class="flex min-h-7 flex-wrap items-center justify-between gap-1">
      <h2 class="font-bold">Код турнира</h2>
      <LockIcon v-if="isJoinClosed" class="size-5.5" />
      <p
        v-else
        class="flex min-h-7 items-center gap-1.5 rounded-full px-2.5 text-sm font-bold"
        :class="isFull ? 'bg-muted' : 'bg-success/15 text-success'"
      >
        <UnlockIcon class="size-4 shrink-0" />
        Приём открыт
      </p>
    </div>
    <p
      class="mt-1 pl-[0.105em] text-center text-[3.375rem]/[1.1] font-bold tracking-[0.105em] tabular-nums max-[369px]:text-5xl/[1.1]"
      :class="{ 'text-muted-foreground/60': isJoinClosed }"
    >
      {{ number }}
    </p>
    <p
      class="mt-0.5 text-center text-[0.9375rem]"
      :class="isJoinClosed || isFull ? 'font-bold' : 'text-muted-foreground'"
    >
      {{ hint }}
    </p>
    <div class="mt-3 flex gap-2">
      <Button
        type="button"
        variant="outline"
        class="mr-auto text-[0.9375rem] max-[369px]:gap-1.5 max-[369px]:has-[>svg]:px-2"
        :aria-label="isJoinClosed ? 'Открыть приём участников' : 'Закрыть приём участников'"
        @click="creatorStore.setJoinClosed(!isJoinClosed)"
      >
        <component :is="isJoinClosed ? UnlockIcon : LockIcon" class="size-5" />
        {{ isJoinClosed ? 'Открыть приём' : 'Закрыть приём' }}
      </Button>
      <Button
        type="button"
        variant="outline"
        size="icon"
        aria-label="Скопировать ссылку"
        :class="SHARE_BUTTON"
        :disabled="isJoinClosed"
        @click="copyLink"
      >
        <LinkIcon class="size-5.5" />
      </Button>
      <Button
        type="button"
        variant="outline"
        size="icon"
        aria-label="Показать QR-код"
        :class="SHARE_BUTTON"
        :disabled="isJoinClosed"
        @click="isShowingCode = true"
      >
        <QrIcon class="size-5.5" />
      </Button>
    </div>
    <QrCodeDialog v-model:open="isShowingCode" :link="link" :number="number" />
  </section>
</template>
