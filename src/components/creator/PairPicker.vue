<script setup lang="ts">
import { X } from '@lucide/vue'
import { computed, ref } from 'vue'
import { participantLabel } from '@/components/common/labels'
import ParticipantName from '@/components/common/ParticipantName.vue'
import { Button } from '@/components/ui/button'
import type { Participant } from '@/types/shared/competition'

const props = defineProps<{
  participants: Participant[]
  disabled?: boolean
  /** The id of the error's element while there is an error. */
  errorId?: string
}>()

const pairs = defineModel<string[][]>({ required: true })

const chosen = ref<string>()

const byNumber = computed(() => new Map(props.participants.map((p) => [p.number, p])))
const members = (pair: string[]) => pair.flatMap((number) => byNumber.value.get(number) ?? [])
const remaining = computed(() => {
  const paired = new Set(pairs.value.flat())
  return props.participants.filter(({ number }) => !paired.has(number))
})
const first = computed(() => remaining.value.find(({ number }) => number === chosen.value))

function choose(number: string) {
  if (first.value && first.value.number !== number) {
    pairs.value = [...pairs.value, [first.value.number, number]]
    chosen.value = undefined
  } else {
    chosen.value = first.value ? undefined : number
  }
}

function split(index: number) {
  pairs.value = pairs.value.filter((_, other) => other !== index)
}
</script>

<template>
  <div class="grid gap-4">
    <ol v-if="pairs.length > 0" class="divide-y rounded-md border">
      <li
        v-for="(pair, index) in pairs"
        :key="pair.join()"
        class="flex items-center gap-3 py-1 pr-1 pl-3"
      >
        <span
          class="grid size-7 shrink-0 place-items-center rounded-full bg-muted text-sm text-muted-foreground tabular-nums"
        >
          {{ index + 1 }}
        </span>
        <span class="grid min-w-0 flex-1 gap-1 py-1">
          <ParticipantName
            v-for="participant in members(pair)"
            :key="participant.number"
            :participant="participant"
            size="sm"
          />
        </span>
        <Button
          type="button"
          variant="ghost"
          size="icon"
          :disabled="disabled"
          :aria-label="`Разделить пару ${index + 1}`"
          @click="split(index)"
        >
          <X />
        </Button>
      </li>
    </ol>

    <div v-if="remaining.length > 0" class="grid gap-3">
      <p class="text-sm text-muted-foreground" aria-live="polite">
        {{
          first
            ? `Кто играет вместе с «${participantLabel(first)}»?`
            : 'Выберите двоих, кто играет вместе'
        }}
      </p>
      <Button
        v-for="participant in remaining"
        :key="participant.number"
        type="button"
        variant="outline"
        class="min-w-0 justify-start font-normal aria-pressed:border-foreground aria-pressed:inset-ring aria-pressed:inset-ring-foreground"
        :disabled="disabled"
        :aria-pressed="participant.number === first?.number"
        :aria-invalid="!!errorId"
        :aria-describedby="errorId"
        @click="choose(participant.number)"
      >
        <ParticipantName :participant="participant" size="sm" />
      </Button>
    </div>
  </div>
</template>
