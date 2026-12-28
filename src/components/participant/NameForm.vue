<script setup lang="ts">
import { useForm } from 'vee-validate'
import { computed, ref, useTemplateRef } from 'vue'
import ParticipantNameField from '@/components/common/ParticipantNameField.vue'
import BackHeader from '@/components/common/BackHeader.vue'
import WarningDisclosure from '@/components/common/WarningDisclosure.vue'
import FormSections from '@/components/form/FormSections.vue'
import { Button } from '@/components/ui/button'
import { useNotice } from '@/composables/useNotice'
import { focusFirstInvalid } from '@/lib/forms'
import { useParticipantStore } from '@/stores/participant'
import CompetitionTitle from './CompetitionTitle.vue'
import NumberDialog from './NumberDialog.vue'
import type { FoundCompetition } from '@/types/shared/participation'

const props = defineProps<{ competition: string }>()

const participantStore = useParticipantStore()
const { showNotice } = useNotice()
const form = useTemplateRef('form')
const failure = ref('')
const isEnteringNumber = ref(false)
const found = ref<FoundCompetition | null>(null)
const quotedName = computed(() => (found.value?.name ? `«${found.value.name}»` : props.competition))
type Refusal = 'closed' | 'full'
const lookup = ref<'pending' | 'found' | 'not-found' | Refusal | 'failed'>('pending')

const { handleSubmit, isSubmitting } = useForm({
  initialValues: { name: participantStore.savedName },
})

const refusals = computed<Record<Refusal, { title: string; notice: string; text: string }>>(() => ({
  closed: {
    title: 'Приём участников закрыт',
    notice: `В турнире ${quotedName.value} уже нельзя участвовать.`,
    text: `Приём участников в турнир ${quotedName.value} закрыт.`,
  },
  full: {
    title: 'Мест больше нет',
    notice: `В турнире ${quotedName.value} уже набрано наибольшее число участников.`,
    text: `В турнире ${quotedName.value} больше нет мест.`,
  },
}))
const refusal = computed(() =>
  lookup.value === 'closed' || lookup.value === 'full' ? refusals.value[lookup.value] : null,
)

function refuse(reason: Refusal) {
  lookup.value = reason
  const { title, notice } = refusals.value[reason]
  showNotice({ title, description: notice })
}

async function load() {
  lookup.value = 'pending'
  try {
    found.value = await participantStore.find(props.competition)
    if (found.value?.isJoinClosed) refuse('closed')
    else if (found.value?.isFull) refuse('full')
    else lookup.value = found.value ? 'found' : 'not-found'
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
  <form ref="form" class="flex flex-1 flex-col" novalidate @submit="submit">
    <FormSections is-page>
      <template #header>
        <BackHeader title="Вход в турнир">
          <template v-if="found" #default>
            <CompetitionTitle
              :name="found.name"
              :number="competition"
              :sport="found.sport"
              :start-time="found.startTime"
            />
          </template>
        </BackHeader>
      </template>

      <p v-if="lookup === 'pending'" role="status" class="text-muted-foreground">
        Looking for the competition…
      </p>
      <p v-else-if="refusal" class="wrap-anywhere">{{ refusal.text }}</p>
      <p v-else-if="lookup === 'not-found'" role="alert">Турнира с кодом {{ competition }} нет.</p>
      <p v-else-if="lookup === 'failed'" role="alert">No connection to the server.</p>
      <ParticipantNameField
        v-else-if="found"
        label="Ваше имя в игре"
        hint="Введите своё имя или нажмите на кубик, чтобы придумать его."
        :sport="found.sport"
      />

      <template v-if="lookup === 'found'" #warning>
        <WarningDisclosure title="Возвращайтесь в игру отсюда" is-open>
          Для продолжения игры используйте это же устройство и браузер. Не очищайте данные сайта до
          окончания турнира.
        </WarningDisclosure>
      </template>

      <template #action>
        <template v-if="lookup === 'found'">
          <p v-if="failure" role="alert" class="text-sm text-destructive">{{ failure }}</p>
          <Button type="submit" size="lg" :disabled="isSubmitting">Отправить заявку</Button>
        </template>
        <Button v-else-if="lookup === 'failed'" type="button" size="lg" @click="load">
          Try again
        </Button>
        <Button
          v-else-if="lookup !== 'pending'"
          type="button"
          size="lg"
          @click="isEnteringNumber = true"
        >
          Ввести другой код
        </Button>
      </template>
    </FormSections>
  </form>
  <NumberDialog v-model:open="isEnteringNumber" @entered="retry" />
</template>
