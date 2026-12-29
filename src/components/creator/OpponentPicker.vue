<script setup lang="ts">
import { computed, ref } from 'vue'
import ParticipantName from '@/components/common/ParticipantName.vue'
import { participantName } from '@/components/common/labels'
import { Checkbox } from '@/components/ui/checkbox'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import type { Participant } from '@/types/shared/competition'
import { sideKey } from './firstRound'

const LONG_LIST = 10

const props = defineProps<{ sides: string[][]; participants: Map<string, Participant> }>()

/** At most two sides. */
const chosen = defineModel<string[][]>({ required: true })

const query = ref('')

const options = computed(() => {
  const keys = new Set(chosen.value.map(sideKey))
  return props.sides.map((side) => ({
    side,
    key: sideKey(side),
    isChosen: keys.has(sideKey(side)),
    members: side.flatMap((number) => props.participants.get(number) ?? []),
  }))
})
const found = computed(() => {
  const term = query.value.trim().toLowerCase()
  return options.value.filter(({ members }) =>
    members.some((member) =>
      `${participantName(member)} ${member.number}`.toLowerCase().includes(term),
    ),
  )
})

function toggle(side: string[], isChosen: boolean) {
  chosen.value = isChosen
    ? chosen.value.filter((other) => sideKey(other) !== sideKey(side))
    : [...chosen.value, side]
}
</script>

<template>
  <div class="grid grid-cols-1 gap-2.5">
    <div v-if="sides.length > LONG_LIST" role="search" class="sticky top-0 z-1 bg-card pt-1">
      <Input
        v-model="query"
        type="search"
        placeholder="Имя или номер"
        aria-label="Поиск по имени или номеру"
        autocomplete="off"
        autocapitalize="none"
        spellcheck="false"
        enterkeyhint="done"
        @keydown.enter.prevent="($event.target as HTMLInputElement).blur()"
      />
    </div>
    <div v-if="found.length > 0" class="divide-y overflow-hidden rounded-md border">
      <Label
        v-for="{ side, key, members, isChosen } in found"
        :key="key"
        class="min-h-13 gap-2.5 px-3 py-1.5 text-base has-data-[state=checked]:bg-warning"
      >
        <Checkbox
          :model-value="isChosen"
          :disabled="!isChosen && chosen.length === 2"
          @update:model-value="toggle(side, isChosen)"
        />
        <span class="grid min-w-0 flex-1 gap-1">
          <ParticipantName
            v-for="member in members"
            :key="member.number"
            :participant="member"
            is-in-game
            class="font-bold"
          />
        </span>
      </Label>
    </div>
    <p v-else class="py-3 text-center text-muted-foreground">Никого не нашли</p>
  </div>
</template>
