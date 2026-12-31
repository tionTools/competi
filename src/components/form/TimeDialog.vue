<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import MinusIcon from '@/components/icons/MinusIcon.vue'
import PlusIcon from '@/components/icons/PlusIcon.vue'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'

const HOURS = 24
const MINUTES = 60
const MINUTE_STEP = 5

defineProps<{ title: string; description: string }>()

/** "18:30", or empty when not set. */
const value = defineModel<string>({ required: true })
const open = defineModel<boolean>('open', { required: true })

const { t } = useI18n()
const hours = ref(0)
const minutes = ref(0)

const parts = computed(() => [
  {
    value: hours.value,
    step: stepHours,
  },
  {
    value: minutes.value,
    step: stepMinutes,
  },
])

const twoDigits = (part: number) => String(part).padStart(2, '0')

function stepHours(direction: 1 | -1) {
  hours.value = (hours.value + direction + HOURS) % HOURS
}

function stepMinutes(direction: 1 | -1) {
  minutes.value = (minutes.value + direction * MINUTE_STEP + MINUTES) % MINUTES
}

/** Starts from the time that is set, or from the next full hour. */
watch(
  open,
  (isOpen) => {
    if (!isOpen) return
    const [setHours, setMinutes] = value.value.split(':').map(Number)
    hours.value = value.value ? (setHours ?? 0) : (new Date().getHours() + 1) % HOURS
    minutes.value = value.value ? (setMinutes ?? 0) : 0
  },
  { immediate: true },
)

function save(time: string) {
  value.value = time
  open.value = false
}
</script>

<template>
  <Dialog v-model:open="open">
    <DialogContent class="gap-6">
      <DialogHeader>
        <DialogTitle>{{ title }}</DialogTitle>
        <DialogDescription>{{ description }}</DialogDescription>
      </DialogHeader>
      <div class="flex items-center justify-center gap-3">
        <template v-for="(part, index) in parts" :key="index">
          <span v-if="index" class="text-5xl font-bold">:</span>
          <div class="grid justify-items-center gap-3">
            <Button
              type="button"
              variant="outline"
              size="icon"
              class="h-13 w-20"
              @click="part.step(1)"
            >
              <PlusIcon class="size-6" />
            </Button>
            <output class="text-5xl font-bold tabular-nums">{{ twoDigits(part.value) }}</output>
            <Button
              type="button"
              variant="outline"
              size="icon"
              class="h-13 w-20"
              @click="part.step(-1)"
            >
              <MinusIcon class="size-6" />
            </Button>
          </div>
        </template>
      </div>
      <div class="grid gap-3">
        <Button type="button" size="lg" @click="save(`${twoDigits(hours)}:${twoDigits(minutes)}`)">
          {{ t('timeField.set') }}
        </Button>
        <Button v-if="value" type="button" variant="link" class="text-base" @click="save('')">
          {{ t('timeField.erase') }}
        </Button>
      </div>
    </DialogContent>
  </Dialog>
</template>
