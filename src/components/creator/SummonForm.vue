<script setup lang="ts">
import { computed, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { summonsLabel } from '@/components/common/summons'
import WarningMessage from '@/components/common/WarningMessage.vue'
import { Button } from '@/components/ui/button'
import { RadioGroup, RadioGroupCard } from '@/components/ui/radio-group'
import { toast } from '@/lib/toasts'
import { useCreatorStore } from '@/stores/creator'
import type { Participant, Sport } from '@/types/shared/competition'
import type { Summons } from '@/types/shared/participation'

const props = defineProps<{ participant: Participant; sport: Sport; tables: number[] }>()
const emit = defineEmits<{ sent: [] }>()

const { t } = useI18n()

const creatorStore = useCreatorStore()

const to = ref<Summons['to']>('referee')
const table = ref(props.tables.length === 1 ? props.tables[0] : undefined)
const isSending = ref(false)
const failure = ref('')
/** It has reached the phone, but the page is hidden there and no notification shows it. */
const isUnnoticed = ref(false)

const options = computed<{ value: Summons['to']; label: string }[]>(() => [
  { value: 'referee', label: summonsLabel({ to: 'referee' }, props.sport) },
  { value: 'organizers', label: summonsLabel({ to: 'organizers' }, props.sport) },
  { value: 'table', label: t(`places.${props.sport}.summon`) },
])

const summons = computed<Summons | null>(() => {
  if (to.value !== 'table') return { to: to.value }
  return table.value ? { to: 'table', table: table.value } : null
})

async function send() {
  if (isUnnoticed.value) {
    emit('sent')
    return
  }
  if (!summons.value) return
  isSending.value = true
  failure.value = ''
  try {
    if (await creatorStore.summon(props.participant.number, summons.value)) {
      const { presence, hasNotifications } = props.participant
      isUnnoticed.value = presence !== 'active' && !hasNotifications
      if (isUnnoticed.value) return
      toast.success(t('summon.sent'))
      emit('sent')
    } else {
      failure.value = t('summon.offline')
    }
  } catch {
    failure.value = "Couldn't send the message. Check your connection and try again."
  } finally {
    isSending.value = false
  }
}
</script>

<template>
  <form class="grid gap-6" novalidate @submit.prevent="send">
    <RadioGroup v-if="!isUnnoticed" v-model="to" :disabled="isSending">
      <RadioGroupCard
        v-for="{ value, label } in options"
        :key="value"
        :value="value"
        class="min-h-13 text-base data-[state=checked]:bg-accent"
      >
        {{ label }}
      </RadioGroupCard>
    </RadioGroup>
    <div v-if="to === 'table' && !isUnnoticed" class="grid gap-2">
      <p class="font-bold">{{ t(`places.${sport}.one`) }}</p>
      <RadioGroup v-model="table" class="grid-cols-6 gap-2" :disabled="isSending">
        <RadioGroupCard
          v-for="number in tables"
          :key="number"
          :value="number"
          class="text-lg font-semibold tabular-nums data-[state=checked]:bg-accent"
        >
          {{ number }}
        </RadioGroupCard>
      </RadioGroup>
    </div>
    <WarningMessage v-if="isUnnoticed" :title="t('summon.unnoticedTitle')">
      {{ t('summon.unnoticed') }}
    </WarningMessage>
    <div class="grid gap-2">
      <p v-if="failure" class="text-sm text-destructive">{{ failure }}</p>
      <Button type="submit" size="lg" :disabled="isSending || !summons">
        {{ t(isUnnoticed ? 'common.close' : 'summon.send') }}
      </Button>
    </div>
  </form>
</template>
