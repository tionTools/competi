<script setup lang="ts">
import { useForm } from 'vee-validate'
import { computed, onUnmounted, ref, useTemplateRef, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import { useRouter } from 'vue-router'
import ParticipantNameField from '@/components/common/ParticipantNameField.vue'
import BackHeader from '@/components/common/BackHeader.vue'
import WarningDisclosure from '@/components/common/WarningDisclosure.vue'
import FormSections from '@/components/form/FormSections.vue'
import WarningIcon from '@/components/icons/WarningIcon.vue'
import { Button } from '@/components/ui/button'
import { focusFirstInvalid } from '@/lib/forms'
import { toast } from '@/lib/toasts'
import { useParticipantStore } from '@/stores/participant'
import { useSocketStore } from '@/stores/socket'
import CompetitionTitle from './CompetitionTitle.vue'
import JoinRefusal from './JoinRefusal.vue'
import type { FoundCompetition } from '@/types/shared/participation'

const props = defineProps<{ competition: string }>()

const { t } = useI18n()
const participantStore = useParticipantStore()
const socketStore = useSocketStore()
const router = useRouter()
const form = useTemplateRef('form')
const failure = ref('')
const found = ref<FoundCompetition | null>(null)
type Refusal = 'closed' | 'full'
const lookup = ref<'pending' | 'found' | Refusal>('pending')

const { handleSubmit, isSubmitting } = useForm({
  initialValues: { name: participantStore.savedName },
})

const refusal = computed(() =>
  lookup.value === 'closed' || lookup.value === 'full' ? t(`joinForm.${lookup.value}`) : null,
)
/** The notice at the top of the page says it already once the connection is lost. */
const error = computed(() => (socketStore.isLost ? '' : failure.value))

let hasLeft = false
onUnmounted(() => (hasLeft = true))

/** The server forgets a competition once it is over, so a number that never existed looks the same. */
function goHome() {
  // Someone whose competition has just ended is already told so and sent there.
  if (hasLeft || participantStore.ending) return
  toast.success(t('joinForm.finished'))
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
    // The page has been left: there is nobody to answer.
  }
}

watch(
  () => socketStore.isConnected,
  (isConnected) => {
    if (isConnected) failure.value = ''
  },
)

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
  // Enter in the name field submits even while the button is disabled.
  if (lookup.value !== 'found') return event.preventDefault()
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
        <BackHeader :title="t('joinForm.title')">
          <CompetitionTitle
            :name="found?.name"
            :number="competition"
            :sport="found?.sport"
            :start-time="found?.startTime"
          />
        </BackHeader>
      </template>

      <ParticipantNameField
        :label="t('joinForm.name')"
        :hint="t('joinForm.nameHint')"
        :sport="found?.sport"
      />

      <template #warning>
        <WarningDisclosure :title="t('joinForm.warningTitle')" is-open>
          {{ t('joinForm.warning') }}
        </WarningDisclosure>
      </template>

      <template #action>
        <p
          v-if="error"
          class="flex gap-2 rounded-md border border-alert-foreground/30 bg-alert p-2.5 text-[0.9375rem]/snug font-bold text-alert-foreground"
        >
          <WarningIcon class="size-5 shrink-0" />
          {{ error }}
        </p>
        <Button type="submit" size="lg" :disabled="isSubmitting || lookup !== 'found'">
          {{ t('joinForm.submit') }}
        </Button>
      </template>
    </FormSections>
  </form>
</template>
