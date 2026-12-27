<script setup lang="ts">
import { useField, useForm } from 'vee-validate'
import { computed, ref, useId, useTemplateRef } from 'vue'
import { PLACE_LABELS } from '@/components/common/sports'
import { Button } from '@/components/ui/button'
import { focusFirstInvalid } from '@/lib/forms'
import { useCreatorStore } from '@/stores/creator'
import type { Competition, Game } from '@/types/shared/competition'
import TableGrid from './TableGrid.vue'

const props = defineProps<{ game: Game; competition: Competition }>()
const emit = defineEmits<{ saved: [] }>()

const creatorStore = useCreatorStore()
const form = useTemplateRef('form')
const errorId = useId()
const hasFailed = ref(false)

const { handleSubmit, isSubmitting } = useForm({
  initialValues: { tables: [...props.game.tables] },
})
const { value: tables, errorMessage } = useField<number[]>(
  'tables',
  (chosen) => chosen.length > 0 || 'Выберите хотя бы один вариант',
)
const isEveryTable = computed(() => tables.value.length === props.competition.tables.length)

const save = handleSubmit(async ({ tables }) => {
  hasFailed.value = false
  try {
    await creatorStore.setGameTables({ game: props.game.id, tables })
    emit('saved')
  } catch {
    hasFailed.value = true
  }
})

async function submit(event: Event) {
  await save(event)
  await focusFirstInvalid(form.value)
}
</script>

<template>
  <form ref="form" class="flex min-h-0 min-w-0 flex-col gap-6" novalidate @submit="submit">
    <div class="-mx-6 grid min-h-0 grid-cols-1 gap-3 overflow-y-auto px-6 pb-1">
      <Button
        v-if="competition.tables.length > 1"
        type="button"
        variant="link"
        class="-mt-2 h-9 justify-self-end px-0 focus-visible:ring-0 focus-visible:underline"
        @click="tables = isEveryTable ? [] : [...competition.tables]"
      >
        {{ isEveryTable ? 'Снять все' : 'Выбрать все' }}
      </Button>
      <TableGrid
        v-model="tables"
        :tables="competition.tables"
        :label="PLACE_LABELS[competition.sport].one"
        :games="competition.games"
        :error-id="errorMessage && errorId"
      />
    </div>
    <div class="grid gap-2">
      <p v-if="errorMessage" :id="errorId" role="alert" class="text-sm text-destructive">
        {{ errorMessage }}
      </p>
      <p v-if="hasFailed" role="alert" class="text-sm text-destructive">
        Couldn't save. Check your connection and try again.
      </p>
      <Button type="submit" size="lg" :disabled="isSubmitting">Сохранить</Button>
    </div>
  </form>
</template>
