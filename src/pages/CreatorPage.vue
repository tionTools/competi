<script setup lang="ts">
import { onUnmounted } from 'vue'
import BackHeader from '@/components/common/BackHeader.vue'
import SportRulesProvider from '@/components/common/SportRulesProvider.vue'
import WarningDisclosure from '@/components/common/WarningDisclosure.vue'
import CompetitionOverview from '@/components/creator/CompetitionOverview.vue'
import SettingsForm from '@/components/creator/SettingsForm.vue'
import CheckIcon from '@/components/icons/CheckIcon.vue'
import { useCreatorStore } from '@/stores/creator'

const creatorStore = useCreatorStore()

creatorStore.open()
onUnmounted(() => creatorStore.close())
</script>

<template>
  <SportRulesProvider
    v-if="creatorStore.competition"
    :key="creatorStore.competition.number"
    :sport="creatorStore.competition.sport"
  >
    <CompetitionOverview :competition="creatorStore.competition" />
  </SportRulesProvider>
  <p v-else-if="creatorStore.isRestoring" role="status" class="text-muted-foreground">
    Connecting to the competition…
  </p>
  <SettingsForm
    v-else
    :save="creatorStore.create"
    submit-label="Создать турнир"
    failure-message="Couldn't create the competition."
  >
    <template #header>
      <BackHeader title="Новый турнир" />
      <p
        v-if="creatorStore.isFinished"
        role="status"
        class="flex items-center gap-3 rounded-md bg-muted px-4 py-3"
      >
        <CheckIcon class="size-5 shrink-0" />
        Прошлый турнир завершён
      </p>
    </template>
    <template #warning>
      <WarningDisclosure title="Управление доступно только здесь" is-open>
        Возвращайтесь к турниру с этого устройства и в этом же браузере. Если очистить данные сайта,
        доступ к управлению пропадёт.
      </WarningDisclosure>
    </template>
  </SettingsForm>
</template>
