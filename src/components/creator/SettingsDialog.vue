<script setup lang="ts">
import { ref, useId, watch } from 'vue'
import soundOff from '@/assets/icons/sound-off.svg'
import soundOn from '@/assets/icons/sound-on.svg'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Label } from '@/components/ui/label'
import { Switch } from '@/components/ui/switch'
import { previewSound } from '@/lib/sounds'
import { useCreatorStore } from '@/stores/creator'
import type { Competition, CompetitionSettings } from '@/types/shared/competition'
import SettingsForm from './SettingsForm.vue'

defineProps<{ competition: Competition }>()

const open = defineModel<boolean>('open', { required: true })

const creatorStore = useCreatorStore()
const soundId = useId()
const isSoundOn = ref(creatorStore.isJoinSoundOn)

watch(open, () => (isSoundOn.value = creatorStore.isJoinSoundOn))

/** Turned on, it is heard at once: the creator learns the sound and checks the volume. */
function switchSound(isOn: boolean) {
  isSoundOn.value = isOn
  if (isOn) void previewSound('joined')
}

async function save({ name, startTime, tableCount }: CompetitionSettings) {
  await creatorStore.updateSettings({ name, startTime, tableCount })
  creatorStore.isJoinSoundOn = isSoundOn.value
  open.value = false
}
</script>

<template>
  <Dialog v-model:open="open">
    <DialogContent class="gap-6 px-4">
      <DialogHeader>
        <DialogTitle>Настройки</DialogTitle>
        <DialogDescription>Название и время начала сразу увидят все участники.</DialogDescription>
      </DialogHeader>
      <SettingsForm
        :initial="{
          name: competition.name,
          startTime: competition.startTime,
          sport: competition.sport,
          tableCount: competition.tables.length,
        }"
        :save="save"
        submit-label="Сохранить"
        failure-message="Couldn't save the settings."
      >
        <template #more>
          <div class="border-t pt-3">
            <Label :for="soundId" class="min-h-14 gap-3">
              <img :src="isSoundOn ? soundOn : soundOff" alt="" class="size-6 shrink-0" />
              <span class="grid min-w-0 flex-1 gap-1">
                <span :id="`${soundId}-title`" class="text-[1.0625rem]/tight">
                  Звук при новой заявке
                </span>
                <span class="text-base/tight font-normal text-muted-foreground">
                  {{ isSoundOn ? 'Включён' : 'Выключен' }}
                </span>
              </span>
              <Switch
                :id="soundId"
                :model-value="isSoundOn"
                :aria-labelledby="`${soundId}-title`"
                @update:model-value="switchSound"
              />
            </Label>
          </div>
        </template>
      </SettingsForm>
    </DialogContent>
  </Dialog>
</template>
