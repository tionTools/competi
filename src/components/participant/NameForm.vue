<script setup lang="ts">
import { useForm } from 'vee-validate'
import { computed, ref, useTemplateRef } from 'vue'
import ParticipantNameField from '@/components/participant/common/ParticipantNameField.vue'
import BackHeader from '@/components/participant/common/BackHeader.vue'
import CompetitionHeader from '@/components/participant/common/CompetitionHeader.vue'
import { Button } from '@/components/participant/ui/button'
import { useNotice } from '@/composables/useNotice'
import { focusFirstInvalid } from '@/lib/forms'
import { useParticipantStore } from '@/stores/participant'
import NumberDialog from './NumberDialog.vue'
import type { Sport } from '@/types/shared/competition'

const props = defineProps<{ competition: string }>()

const participantStore = useParticipantStore()
const { showNotice } = useNotice()
const form = useTemplateRef('form')
const failure = ref('')
const isEnteringNumber = ref(false)
const competitionName = ref('')
const quotedName = computed(() =>
  competitionName.value ? `«${competitionName.value}»` : `№ ${props.competition}`,
)
const sport = ref<Sport>()
type Refusal = 'closed' | 'full'
const lookup = ref<'pending' | 'found' | 'not-found' | Refusal | 'failed'>('pending')

const { handleSubmit, isSubmitting } = useForm({
  initialValues: { name: '' },
})

const refusals = computed<Record<Refusal, { title: string; notice: string; text: string }>>(() => ({
  closed: {
    title: 'Приём участников закрыт',
    notice: `В соревновании ${quotedName.value} уже нельзя участвовать.`,
    text: `Приём участников в соревнование ${quotedName.value} закрыт.`,
  },
  full: {
    title: 'Мест больше нет',
    notice: `В соревновании ${quotedName.value} уже набрано наибольшее число участников.`,
    text: `В соревновании ${quotedName.value} больше нет мест.`,
  },
}))
const refusal = computed(() =>
  lookup.value === 'closed' || lookup.value === 'full' ? refusals.value[lookup.value] : null,
)

function refuse(reason: Refusal) {
  lookup.value = reason
  showNotice(refusals.value[reason].title, refusals.value[reason].notice)
}

async function load() {
  lookup.value = 'pending'
  try {
    const found = await participantStore.find(props.competition)
    competitionName.value = found?.name ?? ''
    sport.value = found?.sport
    if (found?.isJoinClosed) refuse('closed')
    else if (found?.isFull) refuse('full')
    else lookup.value = found ? 'found' : 'not-found'
  } catch {
    lookup.value = 'failed'
  }
}

/** Another number opens another page, the same one has to be looked up again here. */
function retry(entered: string) {
  if (entered === props.competition) load()
}

const join = handleSubmit(async ({ name }) => {
  failure.value = ''
  try {
    const error = await participantStore.join(props.competition, name)
    if (error === 'not-found') lookup.value = 'not-found'
    if (error === 'closed' || error === 'full') refuse(error)
  } catch {
    failure.value = 'No connection to the server. Please try again.'
  }
})

async function submit(event: Event) {
  await join(event)
  await focusFirstInvalid(form.value)
}

load()
</script>

<template>
  <div class="grid gap-8">
    <BackHeader title="Принять участие">
      <template v-if="sport" #default>
        <CompetitionHeader :name="competitionName" :number="competition" :sport="sport">
          <template v-if="competitionName" #default>Соревнование № {{ competition }}</template>
        </CompetitionHeader>
      </template>
    </BackHeader>
    <p v-if="lookup === 'pending'" role="status" class="text-muted-foreground">
      Looking for the competition…
    </p>
    <div v-else-if="lookup === 'not-found' || refusal" class="grid gap-6">
      <p v-if="refusal" class="wrap-anywhere">{{ refusal.text }}</p>
      <p v-else role="alert">Соревнования с номером {{ competition }} нет.</p>
      <Button type="button" size="lg" @click="isEnteringNumber = true">Ввести другой номер</Button>
      <NumberDialog v-model:open="isEnteringNumber" @entered="retry" />
    </div>
    <div v-else-if="lookup === 'failed'" class="grid gap-6">
      <p role="alert">No connection to the server.</p>
      <Button type="button" size="lg" @click="load">Try again</Button>
    </div>
    <form v-else-if="sport" ref="form" class="grid gap-8" novalidate @submit="submit">
      <ParticipantNameField label="Ваше имя" :sport="sport" autofill />
      <div class="grid gap-2">
        <p v-if="failure" role="alert" class="text-sm text-destructive">{{ failure }}</p>
        <Button type="submit" size="lg" :disabled="isSubmitting">Участвовать</Button>
      </div>
    </form>
  </div>
</template>
