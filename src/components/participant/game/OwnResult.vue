<script setup lang="ts">
import { computed } from 'vue'
import NextIcon from '@/components/icons/NextIcon.vue'
import { plural } from '@/lib/plural'
import { pointsLabel, type Standing } from './standings'

const props = defineProps<{
  own: Standing
  isShared: boolean
  isPair: boolean
  matchesLeft: number
}>()
defineEmits<{ open: [] }>()

const intro = computed(() => {
  if (props.isShared) return props.isPair ? 'Ваша пара делит' : 'Вы делите'
  return props.isPair ? 'У вашей пары' : 'У вас'
})
</script>

<template>
  <button
    type="button"
    class="flex items-center rounded-xl bg-foreground py-3.5 pr-3 text-left leading-tight text-white outline-offset-3 focus-visible:outline-3 focus-visible:outline-ring"
    @click="$emit('open')"
  >
    <span class="flex-[1.07] border-r border-white/30 pr-2 pl-4.5">
      <span class="block">{{ intro }}</span>
      <span class="block heading mt-1 text-[1.75rem] whitespace-nowrap text-primary">
        {{ own.place }}-е место
      </span>
    </span>
    <span class="flex-1 pr-1 pl-4">
      <span class="block mb-1 text-[1.1875rem] font-bold">{{ pointsLabel(own.points) }}</span>
      <span class="block">
        {{
          matchesLeft > 0
            ? `Ещё ${plural(matchesLeft, ['матч', 'матча', 'матчей'])}`
            : 'Всё сыграно'
        }}
      </span>
    </span>
    <NextIcon class="size-5 shrink-0 text-primary" />
  </button>
</template>
