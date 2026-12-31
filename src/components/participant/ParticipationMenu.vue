<script setup lang="ts">
import { BellOff, LogOut, Menu } from '@lucide/vue'
import { computed, ref, shallowRef, useTemplateRef } from 'vue'
import { useI18n } from 'vue-i18n'
import { useRouter } from 'vue-router'
import LanguageDialog from '@/components/common/LanguageDialog.vue'
import LanguageLabel from '@/components/common/LanguageLabel.vue'
import { participantLabel } from '@/components/common/labels'
import { participantColor } from '@/components/common/participantColor'
import ParticipantRenameDialog from '@/components/common/ParticipantRenameDialog.vue'
import BellIcon from '@/components/icons/BellIcon.vue'
import DownloadIcon from '@/components/icons/DownloadIcon.vue'
import EditIcon from '@/components/icons/EditIcon.vue'
import WhistleIcon from '@/components/icons/WhistleIcon.vue'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { ConfirmDialog } from '@/components/ui/confirm-dialog'
import { Dialog, DialogContent, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { useNotificationSwitch } from '@/composables/useNotificationSwitch'
import { canInstall, install } from '@/lib/install'
import { useNotificationStore } from '@/stores/notifications'
import { useParticipantStore } from '@/stores/participant'
import { useRoleStore } from '@/stores/role'
import type { Participation } from '@/types/shared/participation'

const { t } = useI18n()

const ITEM =
  'flex min-h-14 w-full items-center gap-4 rounded-md px-1.5 text-left text-lg/tight font-bold outline-offset-[-3px] focus-visible:outline-3 focus-visible:outline-ring active:bg-accent'

const props = defineProps<{ participation: Participation | null }>()

const participantStore = useParticipantStore()
const notificationStore = useNotificationStore()
const roleStore = useRoleStore()
const router = useRouter()
const { enable, disable } = useNotificationSwitch()
const isOpen = ref(false)
const isRenaming = ref(false)
const isLeaving = ref(false)
const isChoosingLanguage = ref(false)

const trigger = useTemplateRef('trigger')
const chosen = shallowRef<(() => void) | null>(null)

const notificationAction = computed(() => {
  if (notificationStore.isSaving) return null
  if (notificationStore.isEnabled) {
    return { label: t('notifications.turnOff'), icon: BellOff, run: disable }
  }
  return notificationStore.isOffered && !notificationStore.isDenied
    ? { label: t('notifications.turnOn'), icon: BellIcon, run: enable }
    : null
})

const leavingText = computed(() => {
  const name = props.participation?.competitionName
  return name ? t('participation.leaveText', { name }) : t('participation.leaveTextUnnamed')
})

function openCreatorPage() {
  if (roleStore.creatorPage) void router.replace(roleStore.creatorPage)
}

function choose(run: () => void) {
  chosen.value = run
  isOpen.value = false
}

// The next dialog returns the focus to what had it on opening: that must be the menu's button,
// not an item that is gone.
function runChosen(event: Event) {
  if (!chosen.value) return
  event.preventDefault()
  trigger.value?.$el.focus()
  chosen.value()
  chosen.value = null
}
</script>

<template>
  <Dialog v-model:open="isOpen">
    <DialogTrigger as-child>
      <Button
        ref="trigger"
        type="button"
        variant="ghost"
        size="icon"
        :disabled="!participation"
        class="rounded-full border border-border bg-card data-[state=open]:border-foreground data-[state=open]:bg-primary"
      >
        <Menu class="size-6" />
      </Button>
    </DialogTrigger>
    <DialogContent
      class="grid-cols-[minmax(0,1fr)] gap-0 px-4.5 py-3"
      :aria-describedby="undefined"
      @close-auto-focus="runChosen"
    >
      <DialogTitle class="sr-only">{{ t('participation.menu') }}</DialogTitle>
      <div v-if="participation" class="flex items-center gap-3 border-b pt-2 pr-9 pb-4">
        <Badge :color="participantColor(participation.number)" class="size-12 text-xl font-bold">
          {{ participation.number }}
        </Badge>
        <p class="min-w-0 leading-tight">
          <span class="block text-muted-foreground">{{ t('joinForm.name') }}</span>
          <span class="mt-1 block text-[1.0625rem]/tight font-bold wrap-anywhere">
            {{ participantLabel(participation) }}
          </span>
        </p>
      </div>
      <div class="border-b py-1.5">
        <button type="button" :class="ITEM" @click="choose(() => (isRenaming = true))">
          <EditIcon class="size-6 shrink-0" />
          {{ t('participants.rename') }}
        </button>
        <button
          v-if="notificationAction"
          type="button"
          :class="ITEM"
          @click="choose(notificationAction.run)"
        >
          <component :is="notificationAction.icon" class="size-6 shrink-0" />
          {{ notificationAction.label }}
        </button>
      </div>
      <div class="border-b py-1.5">
        <button
          v-if="roleStore.creatorPage"
          type="button"
          :class="ITEM"
          @click="choose(openCreatorPage)"
        >
          <WhistleIcon class="size-6 shrink-0" />
          {{ t('participation.openAsOrganizer') }}
        </button>
        <button type="button" :class="ITEM" @click="choose(() => (isChoosingLanguage = true))">
          <LanguageLabel class="size-6" />
        </button>
        <button v-if="canInstall()" type="button" :class="ITEM" @click="choose(install)">
          <DownloadIcon class="size-6 shrink-0" />
          {{ t('home.install') }}
        </button>
      </div>
      <div class="pt-1.5">
        <button
          type="button"
          class="text-destructive"
          :class="ITEM"
          @click="choose(() => (isLeaving = true))"
        >
          <LogOut class="size-6 shrink-0" />
          {{ t('participation.leave') }}
        </button>
      </div>
    </DialogContent>
  </Dialog>
  <LanguageDialog v-model:open="isChoosingLanguage" />
  <ParticipantRenameDialog
    v-if="participation"
    v-model:open="isRenaming"
    :name="participation.name"
    :sport="participation.sport"
    :description="t('participation.renameHint')"
    :save="participantStore.rename"
  />
  <ConfirmDialog
    v-model:open="isLeaving"
    :title="t('participation.leaveTitle')"
    :description="leavingText"
    :cancel-label="t('participation.stay')"
    :confirm-label="t('participation.leave')"
    @confirm="participantStore.leave()"
  />
</template>
