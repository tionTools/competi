<script setup lang="ts">
import { computed } from 'vue'
import { plural } from '@/lib/plural'
import { pointsLabel, type Standing } from './standings'

const props = defineProps<{
  own: Standing
  isShared: boolean
  isPair: boolean
  matchesLeft: number
}>()

const intro = computed(() => {
  if (props.isShared) return props.isPair ? 'Ваша пара делит' : 'Вы делите'
  return props.isPair ? 'У вашей пары' : 'У вас'
})
</script>

<template>
  <section
    class="grid grid-cols-[1.07fr_1fr] divide-x divide-white/30 rounded-xl bg-foreground py-3.5 leading-tight text-white"
  >
    <div class="pr-2 pl-4.5">
      <p>{{ intro }}</p>
      <p class="heading mt-1 text-[1.75rem] whitespace-nowrap text-primary">
        {{ own.place }}-е место
      </p>
    </div>
    <div class="pr-2 pl-4">
      <p class="mb-1 text-[1.1875rem] font-bold">{{ pointsLabel(own.points) }}</p>
      <p>
        {{
          matchesLeft > 0
            ? `Ещё ${plural(matchesLeft, ['матч', 'матча', 'матчей'])}`
            : 'Всё сыграно'
        }}
      </p>
    </div>
  </section>
</template>
