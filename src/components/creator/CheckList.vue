<script setup lang="ts" generic="T extends string | number">
import { computed } from 'vue'
import MinusIcon from '@/components/icons/MinusIcon.vue'
import { Checkbox } from '@/components/ui/checkbox'
import { Label } from '@/components/ui/label'

const props = defineProps<{
  options: T[]
  allLabel: string
  disabled?: boolean
  /** The id of the error's element while there is an error. */
  errorId?: string
}>()

const selected = defineModel<T[]>({ required: true })

defineSlots<{ default(props: { option: T }): unknown }>()

const isAllSelected = computed(() =>
  props.options.every((option) => selected.value.includes(option)),
)

const isPartial = computed(() => selected.value.length > 0 && !isAllSelected.value)

// In the order of the options, whatever order they were ticked in.
function toggle(value: T) {
  selected.value = props.options.filter(
    (other) => selected.value.includes(other) !== (other === value),
  )
}

function toggleAll() {
  selected.value = isAllSelected.value ? [] : [...props.options]
}
</script>

<template>
  <div class="divide-y overflow-hidden rounded-md border">
    <Label class="min-h-13 gap-2.5 px-3 text-base font-bold">
      <Checkbox
        :model-value="isPartial ? 'indeterminate' : isAllSelected"
        :disabled="disabled"
        :aria-invalid="!!errorId"
        :aria-describedby="errorId"
        class="aria-invalid:border-input"
        @update:model-value="toggleAll"
      >
        <template v-if="isPartial" #default>
          <MinusIcon class="size-4" />
        </template>
      </Checkbox>
      {{ allLabel }}
    </Label>
    <Label
      v-for="option in options"
      :key="option"
      class="min-h-13 gap-2.5 px-3 py-1 text-base has-data-[state=checked]:bg-warning"
    >
      <Checkbox
        :model-value="selected.includes(option)"
        :disabled="disabled"
        @update:model-value="toggle(option)"
      />
      <slot :option="option" />
    </Label>
  </div>
</template>
