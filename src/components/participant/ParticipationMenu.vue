<script setup lang="ts">
import { BellOff, LogOut, Menu } from '@lucide/vue'
import { computed, ref, shallowRef, useTemplateRef } from 'vue'
import { useRouter } from 'vue-router'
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

const trigger = useTemplateRef('trigger')
const chosen = shallowRef<(() => void) | null>(null)

const notificationAction = computed(() => {
  if (notificationStore.isSaving) return null
  if (notificationStore.isEnabled) {
    return { label: 'Отключить уведомления', icon: BellOff, run: disable }
  }
  return notificationStore.isOffered && !notificationStore.isDenied
    ? { label: 'Включить уведомления', icon: BellIcon, run: enable }
    : null
})

const leavingText = computed(() => {
  const competitionName = props.participation?.competitionName
  return `Турнир${competitionName ? ` «${competitionName}»` : ''} продолжится без вас.`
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
      <DialogTitle class="sr-only">Меню участника</DialogTitle>
      <div v-if="participation" class="flex items-center gap-3 border-b pt-2 pr-9 pb-4">
        <Badge :color="participantColor(participation.number)" class="size-12 text-xl font-bold">
          {{ participation.number }}
        </Badge>
        <p class="min-w-0 leading-tight">
          <span class="block text-muted-foreground">Ваше имя в игре</span>
          <span class="mt-1 block text-[1.0625rem]/tight font-bold wrap-anywhere">
            {{ participantLabel(participation) }}
          </span>
        </p>
      </div>
      <div class="border-b py-1.5">
        <button type="button" :class="ITEM" @click="choose(() => (isRenaming = true))">
          <EditIcon class="size-6 shrink-0" />
          Изменить имя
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
          Открыть как организатор
        </button>
        <p class="flex min-h-14 items-center gap-4 px-1.5 text-lg/tight font-bold">
          <LanguageLabel class="size-6" />
        </p>
        <button v-if="canInstall()" type="button" :class="ITEM" @click="choose(install)">
          <DownloadIcon class="size-6 shrink-0" />
          Установить приложение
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
          Выйти из турнира
        </button>
      </div>
    </DialogContent>
  </Dialog>
  <ParticipantRenameDialog
    v-if="participation"
    v-model:open="isRenaming"
    :name="participation.name"
    :sport="participation.sport"
    description="Новое имя сразу увидят все."
    :save="participantStore.rename"
  />
  <ConfirmDialog
    v-model:open="isLeaving"
    title="Выйти из турнира?"
    :description="leavingText"
    cancel-label="Остаться в турнире"
    confirm-label="Выйти из турнира"
    @confirm="participantStore.leave()"
  />
</template>
