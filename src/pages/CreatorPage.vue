<script setup lang="ts">
import { onUnmounted } from 'vue'
import BackHeader from '@/components/common/BackHeader.vue'
import SportRulesProvider from '@/components/common/SportRulesProvider.vue'
import WarningDisclosure from '@/components/common/WarningDisclosure.vue'
import CompetitionOverview from '@/components/creator/CompetitionOverview.vue'
import SettingsForm from '@/components/creator/SettingsForm.vue'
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
  <div v-else class="grid gap-8">
    <BackHeader title="Новое соревнование" />
    <p v-if="creatorStore.isFinished" role="status" class="rounded-md bg-muted px-4 py-3">
      Соревнование завершено. Можно создать новое.
    </p>
    <SettingsForm
      :save="creatorStore.create"
      submit-label="Создать"
      failure-message="Couldn't create the competition."
    >
      <WarningDisclosure title="Управлять можно только в этом браузере">
        Авторизации нет, доступ хранится здесь. На другом устройстве, в другом браузере или после
        очистки его данных вернуться к управлению соревнованием не получится.
      </WarningDisclosure>
    </SettingsForm>
  </div>
</template>
