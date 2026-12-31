<script setup lang="ts">
import { useField, useForm } from 'vee-validate'
import { computed, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { Button } from '@/components/ui/button'
import { useCreatorStore } from '@/stores/creator'
import type { Competition, Game } from '@/types/shared/competition'
import TableGrid from './TableGrid.vue'

const props = defineProps<{ game: Game; competition: Competition }>()
const emit = defineEmits<{ saved: [] }>()

const { t } = useI18n()

const creatorStore = useCreatorStore()
const hasFailed = ref(false)

const { handleSubmit, isSubmitting } = useForm({
  initialValues: { tables: [...props.game.tables] },
})
const { value: tables, errorMessage } = useField<number[]>(
  'tables',
  (chosen) => chosen.length > 0 || t(`places.${props.competition.sport}.chooseOne`),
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
        {{ t(isEveryTable ? 'common.selectNone' : 'common.selectAll') }}
      </Button>
      <TableGrid
        v-model="tables"
        :tables="competition.tables"
        :games="competition.games"
        :is-invalid="!!errorMessage"
      />
    </div>
    <div class="grid gap-2">
      <p v-if="errorMessage" class="font-bold text-destructive">
        {{ errorMessage }}
      </p>
      <p v-if="hasFailed" class="font-bold text-destructive">
        Couldn't save. Check your connection and try again.
      </p>
      <Button type="submit" size="lg" :disabled="isSubmitting || tables.length === 0">{{
        t('common.save')
      }}</Button>
    </div>
  </form>
</template>
