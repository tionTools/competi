<script setup lang="ts">
import { ref, useId, watch } from 'vue'
import { useRouter } from 'vue-router'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/participant/ui/dialog'
import { InputOTP, InputOTPGroup, InputOTPSlot } from '@/components/participant/ui/input-otp'
import { Label } from '@/components/participant/ui/label'

const NUMBER_LENGTH = 4

const emit = defineEmits<{ entered: [number: string] }>()
const open = defineModel<boolean>('open', { required: true })

const router = useRouter()
const id = useId()
const number = ref('')

watch(open, () => {
  number.value = ''
})

// Not the input's `complete` event: it stays silent when one digit of a full number is replaced.
watch(number, (entered) => {
  if (entered.length !== NUMBER_LENGTH) return
  open.value = false
  emit('entered', entered)
  router.push({ name: 'participant', params: { number: entered } })
})
</script>

<template>
  <Dialog v-model:open="open">
    <DialogContent class="gap-6">
      <DialogHeader>
        <DialogTitle>Принять участие</DialogTitle>
        <DialogDescription>Введите номер соревнования из четырёх цифр.</DialogDescription>
      </DialogHeader>
      <div class="grid justify-items-center gap-3">
        <Label :for="id">Номер соревнования</Label>
        <InputOTP
          :id="id"
          v-model="number"
          name="number"
          :maxlength="NUMBER_LENGTH"
          pattern="^\d+$"
          :paste-transformer="(pasted) => pasted?.replace(/\D/g, '') ?? ''"
          push-password-manager-strategy="none"
          autocomplete="off"
        >
          <InputOTPGroup>
            <InputOTPSlot v-for="index in NUMBER_LENGTH" :key="index" :index="index - 1" />
          </InputOTPGroup>
        </InputOTP>
      </div>
    </DialogContent>
  </Dialog>
</template>
