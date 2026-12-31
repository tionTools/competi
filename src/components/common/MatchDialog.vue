<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import type { Participant, Sport } from '@/types/shared/competition'
import OwnMark from './OwnMark.vue'
import PlayerName from './PlayerName.vue'
import type { SideMatch } from './sideMatches'

const props = defineProps<{
  match: SideMatch
  /** The side of whoever is looking. */
  ownSide?: number
  sport: Sport
  isPair: boolean
  /** Only for the creator, who isn't on either side: the title is always the same. */
  isForCreator?: boolean
  membersOf: (side: number) => Participant[]
}>()
const open = defineModel<boolean>('open', { required: true })

const { t } = useI18n()

const played = computed(() => (props.match.isForfeit ? null : props.match.score))
const sides = computed(() => {
  const { side, opponent } = props.match
  const [first, second] = played.value ?? [0, 0]
  return [
    { side, wins: first, hasWon: first > second },
    { side: opponent, wins: second, hasWon: second > first },
  ]
})

const title = computed(() => {
  const { table, score, isForfeit } = props.match
  if (props.isForCreator) return t('match.score')
  if (table !== null) return t(`places.${props.sport}.numbered`, { table })
  if (!score) return t('match.ahead')
  if (isForfeit) return t('match.unplayed')
  if (score[0] === score[1]) return t('results.draw')
  const own = sides.value.find(({ side }) => side === props.ownSide)
  if (!own) return t('match.score')
  return t(own.hasWon ? 'match.youWonTitle' : 'match.youLost')
})
const text = computed(() => {
  const { table, score, isForfeit } = props.match
  if (table !== null) {
    return props.isForCreator
      ? t('match.onAt', { place: t(`places.${props.sport}.numbered`, { table }) })
      : t('match.on')
  }
  if (!score) return t('match.neverMet')
  if (!isForfeit) return ''
  if (score[0] === score[1]) return t('match.bothLeft')
  return t('match.oneLeft')
})
</script>

<template>
  <Dialog v-model:open="open">
    <DialogContent
      class="max-w-[min(calc(100%-1.5rem),var(--container-md))] px-4 pt-5 pb-4"
      v-bind="text ? {} : { 'aria-describedby': undefined }"
    >
      <DialogHeader>
        <DialogTitle>{{ title }}</DialogTitle>
        <DialogDescription v-if="text">{{ text }}</DialogDescription>
      </DialogHeader>
      <div class="grid gap-2">
        <div
          v-for="{ side, wins, hasWon } in sides"
          :key="side"
          class="flex items-center justify-between gap-2 rounded-md bg-background p-3"
        >
          <div class="min-w-0">
            <OwnMark v-if="side === ownSide" :is-pair="isPair" class="mb-1.5" />
            <div class="grid gap-2">
              <PlayerName
                v-for="player in membersOf(side)"
                :key="player.number"
                :player="player"
                :marks-manual="isForCreator"
              />
            </div>
          </div>
          <span
            v-if="played"
            class="heading grid size-12 shrink-0 place-items-center rounded-md text-4xl"
            :class="hasWon && 'bg-primary'"
          >
            {{ wins }}
          </span>
        </div>
      </div>
    </DialogContent>
  </Dialog>
</template>
