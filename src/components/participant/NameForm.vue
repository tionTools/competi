<script setup lang="ts">
import { useForm } from 'vee-validate'
import { computed, onUnmounted, ref, useTemplateRef } from 'vue'
import { useRouter } from 'vue-router'
import ParticipantNameField from '@/components/common/ParticipantNameField.vue'
import BackHeader from '@/components/common/BackHeader.vue'
import WarningDisclosure from '@/components/common/WarningDisclosure.vue'
import FormSections from '@/components/form/FormSections.vue'
import { Button } from '@/components/ui/button'
import { focusFirstInvalid } from '@/lib/forms'
import { toast } from '@/lib/toasts'
import { useParticipantStore } from '@/stores/participant'
import CompetitionTitle from './CompetitionTitle.vue'
import JoinRefusal from './JoinRefusal.vue'
import type { FoundCompetition } from '@/types/shared/participation'

const props = defineProps<{ competition: string }>()

const participantStore = useParticipantStore()
const router = useRouter()
const form = useTemplateRef('form')
const failure = ref('')
const found = ref<FoundCompetition | null>(null)
type Refusal = 'closed' | 'full'
const lookup = ref<'pending' | 'found' | Refusal | 'failed'>('pending')

const { handleSubmit, isSubmitting } = useForm({
  initialValues: { name: participantStore.savedName },
})

const REFUSALS: Record<Refusal, string> = {
  closed: 'Приём участников закрыт',
  full: 'Мест больше нет',
}
const refusal = computed(() =>
  lookup.value === 'closed' || lookup.value === 'full' ? REFUSALS[lookup.value] : null,
)

let hasLeft = false
onUnmounted(() => (hasLeft = true))

/** The server forgets a competition once it is over, so a number that never existed looks the same. */
function goHome() {
  // Someone whose competition has just ended is already told so and sent there.
  if (hasLeft || participantStore.ending) return
  toast.success('Турнир завершён')
  router.replace({ name: 'home' })
}

async function load() {
  lookup.value = 'pending'
  try {
    found.value = await participantStore.find(props.competition)
    if (!found.value) goHome()
    else if (found.value.isJoinClosed) lookup.value = 'closed'
    else if (found.value.isFull) lookup.value = 'full'
    else lookup.value = 'found'
  } catch {
    lookup.value = 'failed'
  }
}

const join = handleSubmit(async ({ name }) => {
  failure.value = ''
  try {
    const error = await participantStore.join(props.competition, name)
    if (error === 'not-found') goHome()
    if (error === 'closed' || error === 'full') lookup.value = error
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
  <JoinRefusal
    v-if="refusal && found"
    :title="refusal"
    :number="competition"
    :competition="found"
  />
  <form v-else ref="form" class="flex flex-1 flex-col" novalidate @submit="submit">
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
      </template>
    </FormSections>
  </form>
</template>
