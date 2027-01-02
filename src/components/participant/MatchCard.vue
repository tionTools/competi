<script setup lang="ts">
import { cva } from 'class-variance-authority'
import run from '@/assets/player/run.svg'
import { participantName } from '@/components/common/labels'
import { participantColor } from '@/components/common/participantColor'
import GameLine from './GameLine.vue'
import { Badge } from '@/components/ui/badge'
import type { Participant, Series } from '@/types/shared/competition'

export type MatchTone = 'won' | 'lost' | 'draw' | 'active' | 'waiting' | 'ahead'

export interface MatchCardData {
  id: string
  tone: MatchTone
  title: string
  text?: string
  game?: { label: string; series: Series }
  score?: string
  opponents: Pick<Participant, 'number' | 'name'>[]
}

const cardVariants = cva('overflow-hidden rounded-xl border-[1.5px] bg-card', {
  variants: {
    tone: {
      won: 'border-celebration-border shadow-[0_2px_0_var(--celebration-border)]',
      lost: 'border-destructive/40 shadow-[0_2px_0_var(--alert-glow)]',
      draw: 'border-border shadow-[0_2px_0_var(--border)]',
      active: 'border-foreground shadow-key',
      waiting: 'border-foreground shadow-key',
      ahead: 'border-border shadow-[0_2px_0_var(--border)]',
    },
  },
})

const headerVariants = cva(
  'relative isolate grid min-h-25 content-center gap-2 overflow-hidden px-4.5 py-4',
  {
    variants: {
      tone: {
        won: 'bg-celebration text-celebration-foreground',
        lost: 'bg-alert text-alert-foreground',
        draw: 'bg-muted',
        active: 'bg-foreground text-white',
        waiting: 'bg-accent',
        ahead: 'bg-muted',
      },
    },
  },
)

defineProps<{ card: MatchCardData }>()
</script>

<template>
  <article :class="cardVariants({ tone: card.tone })">
    <header :class="headerVariants({ tone: card.tone })">
      <GameLine v-if="card.game" v-bind="card.game" class="leading-tight font-bold" />
      <div class="flex items-center gap-3">
        <div class="min-w-0 flex-1">
          <h3
            class="heading text-[2rem]/none wrap-anywhere"
            :class="card.tone === 'active' && 'text-primary'"
          >
            {{ card.title }}
          </h3>
          <p v-if="card.text" class="mt-1.5 text-lg/snug font-bold">{{ card.text }}</p>
        </div>
        <template v-if="card.tone === 'active'">
          <div class="absolute -top-16 -right-12 -z-1 size-52 rounded-full bg-foreground-glow" />
          <img :src="run" alt="" class="outline-drawing h-20 w-26 shrink-0 object-contain" />
        </template>
        <p v-if="card.score" class="heading shrink-0 text-[3.25rem]/none tabular-nums">
          {{ card.score }}
        </p>
      </div>
    </header>
    <div class="grid gap-4 px-4.5 py-4">
      <div v-for="one in card.opponents" :key="one.number" class="flex items-center gap-3">
        <Badge :color="participantColor(one.number)" class="size-10.5 text-xl font-bold">
          {{ one.number }}
        </Badge>
        <p class="min-w-0 text-xl/snug font-bold wrap-anywhere">{{ participantName(one) }}</p>
      </div>
      <slot />
    </div>
  </article>
</template>
