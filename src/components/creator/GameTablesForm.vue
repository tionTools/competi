<script setup lang="ts">
import { useField, useForm } from 'vee-validate'
import { computed, ref, useId } from 'vue'
import { PLACE_LABELS } from '@/components/common/sports'
import { Button } from '@/components/ui/button'
import { useCreatorStore } from '@/stores/creator'
import type { Competition, Game } from '@/types/shared/competition'
import TableGrid from './TableGrid.vue'

const props = defineProps<{ game: Game; competition: Competition }>()
const emit = defineEmits<{ saved: [] }>()

const creatorStore = useCreatorStore()
const errorId = useId()
const hasFailed = ref(false)

const { handleSubmit, isSubmitting } = useForm({
  initialValues: { tables: [...props.game.tables] },
})
const { value: tables, errorMessage } = useField<number[]>(
  'tables',
  (chosen) =>
    chosen.length > 0 || `Выберите хотя бы ${PLACE_LABELS[props.competition.sport].atLeastOne}`,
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
</script>

<template>
  <form class="flex min-h-0 min-w-0 flex-col gap-5" novalidate @submit="save">
    <div class="-mx-4 grid min-h-0 grid-cols-1 gap-1 overflow-y-auto px-4 pb-1">
      <Button
        v-if="competition.tables.length > 1"
        type="button"
        variant="link"
        class="-mt-2 justify-self-end px-0 text-[0.9375rem] -outline-offset-3"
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
      <p v-if="errorMessage" :id="errorId" role="alert" class="font-bold text-destructive">
        {{ errorMessage }}
      </p>
      <p v-if="hasFailed" role="alert" class="font-bold text-destructive">
        Couldn't save. Check your connection and try again.
      </p>
      <Button type="submit" size="lg" :disabled="isSubmitting || tables.length === 0"
        >Сохранить</Button
      >
    </div>
  </form>
</template>
