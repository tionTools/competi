<script setup lang="ts">
import picture from '@/assets/icons/registration-closed.svg'
import BackHeader from '@/components/common/BackHeader.vue'
import StickyAction from '@/components/common/StickyAction.vue'
import { Button } from '@/components/ui/button'
import type { FoundCompetition } from '@/types/shared/participation'
import CompetitionTitle from './CompetitionTitle.vue'

defineProps<{ title: string; number: string; competition: FoundCompetition }>()
</script>

<template>
  <div class="flex flex-1 flex-col gap-6">
    <BackHeader title="Вход в турнир">
      <CompetitionTitle
        :name="competition.name"
        :number="number"
        :sport="competition.sport"
        :start-time="competition.startTime"
      />
    </BackHeader>
    <div role="alert" class="my-auto grid justify-items-center gap-2 text-center">
      <img
        :src="picture"
        alt=""
        width="240"
        height="176"
        class="mb-2 h-[min(11rem,22svh)] w-auto"
      />
      <h2 class="heading text-[1.8125rem] text-balance">{{ title }}</h2>
      <p class="text-[1.0625rem]/[1.41] text-balance text-muted-foreground">
        Если хотите принять участие, обратитесь к организатору.
      </p>
    </div>
    <StickyAction>
      <Button as-child size="lg">
        <RouterLink :to="{ name: 'home' }" replace> На главную </RouterLink>
      </Button>
    </StickyAction>
  </div>
</template>
