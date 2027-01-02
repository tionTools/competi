<script setup lang="ts">
import { useI18n } from 'vue-i18n'
import { cva } from 'class-variance-authority'
import call from '@/assets/player/call.svg'
import cup from '@/assets/player/cup.svg'
import ready from '@/assets/player/ready.svg'
import rest from '@/assets/player/rest.svg'
import run from '@/assets/player/run.svg'
import score from '@/assets/player/score.svg'
import { scoreLabel } from '@/components/common/labels'
import type { Pose, Status } from './status'

const { t } = useI18n()

const POSES: Record<Pose, string> = { call, cup, ready, rest, run, score }

const cardVariants = cva('@container overflow-hidden rounded-xl border-[1.5px]', {
  variants: {
    tone: {
      calm: 'border-border bg-card shadow-[0_2px_0_var(--border)]',
      ready: 'border-foreground bg-primary shadow-key',
      active: 'border-foreground bg-foreground',
      alert: 'border-destructive bg-alert shadow-[0_2px_0_var(--destructive)]',
      finale: 'border-finale-border bg-finale shadow-[0_2px_0_var(--finale-border)]',
      done: 'border-celebration-border bg-celebration shadow-[0_2px_0_var(--celebration-border)]',
    },
  },
})

/** The large pale circle behind the character. */
const glowVariants = cva('absolute -top-24 -right-12 -z-1 size-56 -skew-x-18 rounded-full', {
  variants: {
    tone: {
      calm: 'bg-warning',
      ready: 'bg-primary-glow',
      active: 'bg-foreground-glow',
      alert: 'bg-alert-glow',
      finale: 'bg-finale-glow',
      done: 'bg-celebration-glow',
    },
  },
})

const titleVariants = cva('heading whitespace-pre-line leading-[1.02] tracking-[-0.035em]', {
  variants: {
    tone: {
      calm: '',
      ready: '',
      active: 'text-primary',
      alert: 'text-alert-foreground',
      finale: 'text-finale-foreground',
      done: 'text-celebration-foreground',
    },
    size: {
      xs: 'text-[clamp(1.375rem,7.9cqw,2.1rem)]',
      sm: 'text-[clamp(1.6rem,8.7cqw,2.28rem)]',
      md: 'text-[clamp(1.75rem,10.4cqw,2.55rem)]',
      lg: 'text-[clamp(2.1rem,12.6cqw,3.25rem)]',
      xl: 'text-[clamp(2.6rem,15.6cqw,4.25rem)]',
    },
  },
})

const overlineVariants = cva('mb-1.5 leading-tight font-bold', {
  variants: {
    tone: {
      calm: 'text-muted-foreground',
      ready: '',
      active: 'text-white',
      alert: 'text-muted-foreground',
      finale: 'text-muted-foreground',
      done: 'text-muted-foreground',
    },
  },
})

/** Read by elderly people at a glance: one short call to act, and as few words below it as possible. */
defineProps<{ status: Status }>()
</script>

<template>
  <section :class="cardVariants({ tone: status.tone })">
    <div class="relative isolate px-4.5 pt-4.5 pb-2">
      <div :class="glowVariants({ tone: status.tone })" />
      <div
        v-if="$slots.overline || status.overline"
        :class="overlineVariants({ tone: status.tone })"
      >
        <slot name="overline">{{ status.overline }}</slot>
      </div>
      <div class="flex min-h-23 items-center gap-1">
        <div class="min-w-0 flex-1">
          <h2 :class="titleVariants({ tone: status.tone, size: status.size })">
            {{ status.title }}
          </h2>
        </div>
        <img
          :src="POSES[status.pose]"
          alt=""
          class="-my-0.5 -mr-1 h-26 shrink-0 object-contain @max-[17rem]:hidden"
          :class="[
            status.size === 'xs' ? 'w-[26%]' : 'w-[36%]',
            status.tone === 'active' && 'outline-drawing',
          ]"
        />
      </div>
      <dl
        v-if="status.reports"
        class="mt-3 grid grid-cols-2 divide-x rounded-md bg-card py-3 text-center"
      >
        <div v-for="(report, index) in status.reports" :key="index">
          <dt>{{ t(index === 0 ? 'status.ownScore' : 'status.opponentScore') }}</dt>
          <dd class="text-3xl font-bold tabular-nums">{{ scoreLabel(report) }}</dd>
        </div>
      </dl>
      <p
        v-if="status.text"
        class="mt-3 text-lg/snug text-pretty whitespace-pre-line"
        :class="status.tone === 'active' && 'text-white'"
      >
        {{ status.text }}
      </p>
      <slot name="partner" />
    </div>
    <slot />
  </section>
</template>
