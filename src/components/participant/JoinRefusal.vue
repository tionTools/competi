<script setup lang="ts">
import { useI18n } from 'vue-i18n'
import picture from '@/assets/icons/registration-closed.svg'
import BackHeader from '@/components/common/BackHeader.vue'
import StickyAction from '@/components/common/StickyAction.vue'
import { Button } from '@/components/ui/button'
import type { FoundCompetition } from '@/types/shared/participation'
import CompetitionTitle from './CompetitionTitle.vue'

defineProps<{ title: string; number: string; competition: FoundCompetition }>()

const { t } = useI18n()
</script>

<template>
  <div class="flex flex-1 flex-col gap-6">
    <BackHeader :title="t('joinForm.title')">
      <CompetitionTitle
        :name="competition.name"
        :number="number"
        :sport="competition.sport"
        :start-time="competition.startTime"
      />
    </BackHeader>
    <div class="my-auto grid justify-items-center gap-2 text-center">
      <img
        :src="picture"
        alt=""
        width="240"
        height="176"
        class="mb-2 h-[min(11rem,22svh)] w-auto"
      />
      <h2 class="heading text-[1.8125rem] text-balance">{{ title }}</h2>
      <p class="text-[1.0625rem]/[1.41] text-balance text-muted-foreground">
        {{ t('joinForm.refusalHint') }}
      </p>
    </div>
    <StickyAction>
      <Button as-child size="lg">
        <RouterLink :to="{ name: 'home' }" replace>{{ t('joinForm.home') }}</RouterLink>
      </Button>
    </StickyAction>
  </div>
</template>
