<script setup lang="ts">
import { FileDown } from '@lucide/vue'
import { computed, ref } from 'vue'
import { GAME_FORMATS } from '@/components/common/gameFormats'
import { gameProgress } from '@/components/common/gameProgress'
import { scoreLabel } from '@/components/common/labels'
import { PLACE_ICONS, PLACE_LABELS } from '@/components/common/sports'
import BookIcon from '@/components/icons/BookIcon.vue'
import ChevronIcon from '@/components/icons/ChevronIcon.vue'
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { plural } from '@/lib/plural'
import { useSportRules } from '@/sports/rules'
import type { Game, Sport } from '@/types/shared/competition'

const RULES = 'rules'
/** More tables than this are folded. */
const SHOWN_TABLES = 3

// In the line of facts each has its divider on the left; the one that starts a line is clipped away.
const props = defineProps<{ game: Game; sport: Sport }>()
defineEmits<{ save: [] }>()

const rules = useSportRules()
const series = computed(() => rules.value?.series[props.game.series])
const scores = computed(() =>
  new Intl.ListFormat('ru', { type: 'disjunction' }).format(
    series.value?.scores.filter(([first, second]) => first >= second).map(scoreLabel) ?? [],
  ),
)

const chosenRules = ref<string>()
/** Read once, before the start; then they only take up room. */
const openedRules = computed({
  get: () => chosenRules.value ?? (props.game.isStarted ? '' : RULES),
  // Closing gives undefined, which would mean that nothing has been chosen yet.
  set: (value) => (chosenRules.value = value ?? ''),
})

const areTablesShown = ref(false)
const hiddenCount = computed(() =>
  areTablesShown.value ? 0 : Math.max(0, props.game.tables.length - SHOWN_TABLES),
)
const tables = computed(() => {
  const { one, many } = PLACE_LABELS[props.sport]
  const { tables } = props.game
  const shown = hiddenCount.value > 0 ? tables.slice(0, SHOWN_TABLES) : tables
  return `${tables.length > 1 ? many : one} ${shown.join(', ')}`
})

const progress = computed(() => gameProgress(props.game))
const status = computed(() => {
  const { total, played, isOver } = progress.value
  if (isOver) return { now: 'Все матчи сыграны', rest: `${played} из ${total}` }
  if (props.game.isStarted) {
    return { now: `Сыграно ${played} из ${total}`, rest: `Осталось ${total - played}` }
  }
  return {
    now: 'Ещё не начали',
    rest: `Всего ${plural(total, ['матч', 'матча', 'матчей'])}`,
  }
})
</script>

<template>
  <section class="rounded-xl border bg-card p-4">
    <div class="flex items-start justify-between gap-2">
      <div class="min-w-0">
        <h2 class="heading text-[1.625rem]">{{ GAME_FORMATS[game.format].description }} игра</h2>
        <div class="mt-1.5 overflow-x-clip text-muted-foreground">
          <div class="ml-[-11px] flex flex-wrap gap-y-1 *:border-l *:border-input/50 *:px-2.5">
            <p class="flex items-start gap-1.5">
              <component :is="PLACE_ICONS[sport]" class="mt-0.5 size-5 shrink-0" />
              <span>
                {{ tables }}
                <button
                  v-if="hiddenCount > 0"
                  type="button"
                  class="relative font-bold whitespace-nowrap text-foreground underline underline-offset-4 after:absolute after:-inset-x-2 after:-inset-y-2.5"
                  @click="areTablesShown = true"
                >
                  ещё {{ hiddenCount }}
                </button>
              </span>
            </p>
            <p class="pr-0!">
              {{ plural(game.sides.flat().length, ['участник', 'участника', 'участников']) }}
            </p>
          </div>
        </div>
      </div>
      <Button
        type="button"
        variant="outline"
        class="border-input/60 px-2.5 text-base font-bold"
        aria-label="Сохранить результаты в PDF"
        @click="$emit('save')"
      >
        <FileDown class="size-5" />
        PDF
      </Button>
    </div>

    <Accordion type="single" collapsible v-model="openedRules" class="mt-3 border-t">
      <AccordionItem :value="RULES">
        <AccordionTrigger class="items-center gap-2 py-2.75 text-base font-bold hover:no-underline">
          <span class="flex items-center gap-2">
            <BookIcon class="size-5 shrink-0" />
            <Skeleton v-if="!rules" class="h-5 w-40" />
            <template v-else>{{ series?.label }}</template>
          </span>
          <template #icon>
            <ChevronIcon class="size-5 shrink-0 transition-transform duration-200" />
          </template>
        </AccordionTrigger>
        <AccordionContent class="grid gap-1.5 pb-3.5 text-base/snug">
          <Skeleton v-if="!rules" class="h-12" />
          <template v-else>
            <p class="text-muted-foreground">{{ series?.description }}</p>
            <p>Возможный счёт — {{ scores }}.</p>
          </template>
        </AccordionContent>
      </AccordionItem>
    </Accordion>

    <div class="flex flex-wrap justify-between gap-x-2">
      <p class="font-bold">{{ status.now }}</p>
      <p class="text-muted-foreground">{{ status.rest }}</p>
    </div>
    <div aria-hidden="true" class="mt-2 h-2.25 overflow-hidden rounded-full bg-muted">
      <div
        class="h-full rounded-full bg-done motion-safe:transition-[width]"
        :style="{ width: `${(progress.played / progress.total) * 100}%` }"
      />
    </div>
  </section>
</template>
