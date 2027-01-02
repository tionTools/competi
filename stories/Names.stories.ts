import type { Meta, StoryObj } from '@storybook/vue3-vite'
import OwnMark from '@/components/common/OwnMark.vue'
import ParticipantName from '@/components/common/ParticipantName.vue'
import PlayerName from '@/components/common/PlayerName.vue'
import ScoreSide from '@/components/common/ScoreSide.vue'
import GameBadges from '@/components/creator/GameBadges.vue'
import MatchBadge from '@/components/creator/MatchBadge.vue'
import ReachBadge from '@/components/creator/ReachBadge.vue'
import { Badge, BADGE_COLORS } from '@/components/ui/badge'
import { anna, boris, gone, longNamed, match, nameless } from './data'

export default { title: 'Имена и значки' } satisfies Meta

const people = [anna, boris, longNamed, nameless, gone]

export const Repeated: StoryObj = {
  name: 'Повтор: имя с номером',
  render: () => ({
    components: { ParticipantName, PlayerName, ScoreSide },
    setup: () => ({ people }),
    template: `
      <div class="grid gap-3">
        <p class="text-sm text-muted-foreground">ParticipantName: карточка матча, новая игра</p>
        <ParticipantName v-for="one in people" :key="one.number" :participant="one" class="font-bold" />
      </div>
      <div class="grid gap-3">
        <p class="text-sm text-muted-foreground">PlayerName: список участников, таблица</p>
        <PlayerName v-for="one in people" :key="one.number" :player="one" marks-manual has-presence has-door />
      </div>
      <div class="grid gap-3">
        <p class="text-sm text-muted-foreground">ScoreSide: диалог счёта</p>
        <ScoreSide :members="people" />
      </div>
    `,
  }),
}

export const Badges: StoryObj = {
  name: 'Значки',
  render: () => ({
    components: { Badge, GameBadges, MatchBadge, OwnMark, ReachBadge },
    setup: () => ({
      BADGE_COLORS,
      people,
      matches: [
        match(),
        match({ table: 1 }),
        match({ table: 1, reports: [[2, 0], null] }),
        match({
          table: 1,
          reports: [
            [2, 0],
            [2, 1],
          ],
        }),
        match({ score: [2, 0] }),
      ],
    }),
    template: `
      <div class="flex flex-wrap items-center gap-2">
        <Badge v-for="color in BADGE_COLORS" :key="color" :color="color">{{ color }}</Badge>
      </div>
      <div class="flex items-center gap-2">
        <Badge size="sm">1</Badge><Badge size="md">1</Badge><Badge size="lg">1</Badge>
        <Badge shape="square">1</Badge><Badge size="xl">1</Badge>
      </div>
      <div class="flex flex-wrap gap-2">
        <MatchBadge v-for="(one, index) in matches" :key="index" :match="one" />
      </div>
      <div class="flex gap-4"><ReachBadge v-for="one in people" :key="one.number" :participant="one" /></div>
      <div class="flex gap-2"><GameBadges :names="['1 × 1', '2 × 2']" /></div>
      <OwnMark :is-pair="false" /><OwnMark is-pair />
    `,
  }),
}
