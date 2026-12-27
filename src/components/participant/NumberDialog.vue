<script setup lang="ts">
import { CircleX, LoaderCircle, WifiOff } from '@lucide/vue'
import { promiseTimeout } from '@vueuse/core'
import { onUnmounted, ref, useId, watch } from 'vue'
import { useRouter } from 'vue-router'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { InputOTP, InputOTPGroup, InputOTPSlot } from '@/components/ui/input-otp'
import { Label } from '@/components/ui/label'
import { useParticipantStore } from '@/stores/participant'
import { useSocketStore } from '@/stores/socket'

const TITLES = [
  'Залетаем в игру?',
  'Ну что, сыграем?',
  'Вы с нами?',
  'Присоединяйтесь!',
  'Время показать класс!',
  'Компания в сборе?',
  'Пора в игру!',
]
const NUMBER_LENGTH = 4
/** The answer comes at once: without a pause nobody would notice the search. */
const MIN_SEARCH_MS = 600

const emit = defineEmits<{ entered: [number: string] }>()
const open = defineModel<boolean>('open', { required: true })

const participantStore = useParticipantStore()
const socketStore = useSocketStore()
const router = useRouter()
const id = useId()
const number = ref('')
const title = ref('')

const search = ref<'idle' | 'pending' | 'not-found' | 'failed'>('idle')

// The home page has no connection of its own, the participant's layout does.
let hasOpenedSocket = false

function openSocket() {
  if (socketStore.socket) return
  participantStore.open()
  hasOpenedSocket = true
}

function closeSocket() {
  if (hasOpenedSocket) participantStore.close()
  hasOpenedSocket = false
}

/** Another one each time the dialog opens. */
function changeTitle() {
  const others = TITLES.filter((other) => other !== title.value)
  title.value = others[Math.floor(Math.random() * others.length)] ?? ''
}

watch(open, (isOpen) => {
  number.value = ''
  if (!isOpen) return closeSocket()
  changeTitle()
  openSocket()
})
onUnmounted(closeSocket)

async function lookUp(entered: string) {
  search.value = 'pending'
  const result = await Promise.all([
    participantStore.find(entered),
    promiseTimeout(MIN_SEARCH_MS),
  ]).then(
    ([found]) => (found ? 'found' : 'not-found'),
    () => 'failed' as const,
  )
  if (number.value !== entered) return
  if (result !== 'found') {
    search.value = result
    return
  }

  // The page being opened replaces the connection with its own.
  hasOpenedSocket = false
  await router.push({ name: 'participant', params: { number: entered } })
  open.value = false
  emit('entered', entered)
}

// Not the input's `complete` event: it stays silent when one digit of a full number is replaced.
watch(number, (entered) => {
  search.value = 'idle'
  if (entered.length === NUMBER_LENGTH) lookUp(entered)
})

/** Choosing a digit to correct has to show which one is chosen. */
function startCorrecting() {
  if (search.value === 'not-found') search.value = 'idle'
}
</script>

<template>
  <Dialog v-model:open="open">
    <DialogContent class="gap-6 pb-4">
      <DialogHeader>
        <DialogTitle>{{ title }}</DialogTitle>
        <DialogDescription
          >Введите код из четырёх цифр.<br />Его подскажет организатор.</DialogDescription
        >
      </DialogHeader>
      <div class="grid justify-items-center gap-3">
        <Label :for="id" class="text-[1.0625rem]">Код турнира</Label>
        <div
          @pointerdown="startCorrecting"
          @keydown.left="startCorrecting"
          @keydown.right="startCorrecting"
        >
          <InputOTP
            :id="id"
            v-model="number"
            name="number"
            :maxlength="NUMBER_LENGTH"
            pattern="^\d+$"
            :paste-transformer="(pasted) => pasted?.replace(/\D/g, '') ?? ''"
            push-password-manager-strategy="none"
            autocomplete="off"
            :aria-invalid="search === 'not-found' || undefined"
            :aria-describedby="`${id}-search`"
          >
            <InputOTPGroup>
              <InputOTPSlot v-for="index in NUMBER_LENGTH" :key="index" :index="index - 1" />
            </InputOTPGroup>
          </InputOTP>
        </div>
        <div
          :id="`${id}-search`"
          aria-live="polite"
          class="flex h-6 items-center justify-center gap-2 whitespace-nowrap"
        >
          <template v-if="search === 'pending'">
            <LoaderCircle class="size-5 shrink-0 animate-spin" />
            Ищем турнир…
          </template>
          <template v-else-if="search === 'not-found'">
            <CircleX class="size-5 shrink-0 text-destructive" />
            <span class="font-bold text-destructive">Такого турнира нет</span>
          </template>
          <template v-else-if="search === 'failed'">
            <WifiOff class="size-5 shrink-0" />
            No connection.
            <Button type="button" variant="link" class="px-1 text-base" @click="lookUp(number)"
              >Try again</Button
            >
          </template>
        </div>
      </div>
    </DialogContent>
  </Dialog>
</template>
