<script setup lang="ts">
import { Bell, Check } from '@lucide/vue'
import { computed } from 'vue'
import type { Participation } from '@/types/shared/participation'
import { STEPS, currentStep } from './roadmap'

const props = defineProps<{ participation: Participation }>()

const steps = computed(() => {
  const position = STEPS.findIndex(({ id }) => id === currentStep(props.participation))
  return STEPS.map((step, index) => ({
    ...step,
    isDone: index < position,
    isCurrent: index === position,
  }))
})
</script>

<template>
  <section class="grid gap-4 rounded-xl border p-5">
    <h2 class="text-muted-foreground">Ваш путь в соревновании</h2>
    <ol>
      <li
        v-for="step in steps"
        :key="step.id"
        :aria-current="step.isCurrent ? 'step' : undefined"
        class="group flex gap-3"
      >
        <div class="flex w-5 shrink-0 flex-col items-center">
          <span class="flex h-6 items-center">
            <Check v-if="step.isDone" role="img" aria-label="Пройдено" class="size-5 text-done" />
            <span
              v-else
              class="size-2.5 rounded-full"
              :class="
                step.isCurrent
                  ? 'bg-success motion-safe:animate-status-pulse'
                  : 'border border-muted-foreground'
              "
            />
          </span>
          <span
            class="my-1 w-px flex-1 group-last:hidden"
            :class="step.isDone ? 'bg-done' : 'bg-border'"
          />
        </div>
        <div class="min-w-0 flex-1 pb-4 group-last:pb-0">
          <p
            class="flex items-center gap-2"
            :class="step.isCurrent ? 'font-semibold' : !step.isDone && 'text-muted-foreground'"
          >
            {{ step.title }}
            <Bell
              v-if="step.hasSound"
              role="img"
              aria-label="Со звуковым сигналом"
              class="size-4 shrink-0 text-muted-foreground"
            />
          </p>
        </div>
      </li>
    </ol>
  </section>
</template>
