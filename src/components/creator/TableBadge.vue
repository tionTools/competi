<script lang="ts">
export interface TableMatch {
  gameName: string
  /** The participants of both sides. */
  members: Participant[][]
}
</script>

<script setup lang="ts">
import { ref } from 'vue'
import { I18nT, useI18n } from 'vue-i18n'
import ParticipantName from '@/components/common/ParticipantName.vue'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import type { Participant, Sport } from '@/types/shared/competition'
import TableNumberForm from './TableNumberForm.vue'

defineProps<{
  table: number
  /** Every table of the competition. */
  tables: number[]
  sport: Sport
  /** The one being played at the table. */
  match?: TableMatch
}>()

const { t } = useI18n()
const isOpen = ref(false)

// The keyboard of a phone would cover the page if the field got the focus.
function focusContent(event: Event) {
  event.preventDefault()
  if (!(event.target instanceof HTMLElement)) return
  event.target.querySelector<HTMLElement>('[data-slot="popover-content"]')?.focus()
}
</script>

<template>
  <Popover v-model:open="isOpen">
    <PopoverTrigger
      class="relative grid size-11 place-items-center rounded-full text-[1.0625rem] font-bold tabular-nums outline-none focus-visible:ring-3 focus-visible:ring-ring/50 data-[state=open]:border-foreground data-[state=open]:bg-primary"
      :class="
        match ? 'border-2 border-success bg-success/15' : 'border-[1.5px] border-input bg-card'
      "
    >
      {{ table }}
      <span
        v-if="match"
        class="absolute -top-0.75 -right-0.5 size-3 rounded-full border-2 border-background bg-success"
      />
    </PopoverTrigger>
    <PopoverContent
      align="start"
      :collision-padding="12"
      class="grid w-87 gap-4"
      @open-auto-focus="focusContent"
    >
      <div class="grid gap-2">
        <h2 class="heading text-[1.375rem]">{{ t(`places.${sport}.numbered`, { table }) }}</h2>
        <template v-if="match">
          <I18nT
            keypath="named.game"
            tag="p"
            scope="global"
            class="text-[0.9375rem] text-muted-foreground"
          >
            <template #name>
              <strong>{{ match.gameName }}</strong>
            </template>
          </I18nT>
          <ul class="divide-y border-b">
            <li v-for="(side, index) in match.members" :key="index" class="grid gap-1.5 py-2.5">
              <ParticipantName
                v-for="participant in side"
                :key="participant.number"
                :participant="participant"
                is-whole
                class="font-bold"
              />
            </li>
          </ul>
        </template>
        <p v-else class="text-[0.9375rem] text-muted-foreground">{{ t('places.nobody') }}</p>
      </div>
      <TableNumberForm :table="table" :tables="tables" :sport="sport" @saved="isOpen = false" />
    </PopoverContent>
  </Popover>
</template>
