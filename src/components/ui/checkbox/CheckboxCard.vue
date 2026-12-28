<script setup lang="ts">
import type { CheckboxRootEmits, CheckboxRootProps } from 'reka-ui'
import type { HTMLAttributes } from 'vue'
import { reactiveOmit } from '@vueuse/core'
import CheckIcon from '@/components/icons/CheckIcon.vue'
import { cn } from '@/lib/utils'
import { CheckboxIndicator, CheckboxRoot, useForwardPropsEmits } from 'reka-ui'

const props = defineProps<CheckboxRootProps & { class?: HTMLAttributes['class'] }>()
const emits = defineEmits<CheckboxRootEmits>()

const delegatedProps = reactiveOmit(props, 'class')

const forwarded = useForwardPropsEmits(delegatedProps, emits)
</script>

<template>
  <CheckboxRoot
    data-slot="checkbox-card"
    v-bind="forwarded"
    :class="
      cn(
        'border-input focus-visible:ring-ring/50 data-[state=checked]:border-foreground data-[state=checked]:bg-warning data-[state=checked]:inset-ring-foreground aria-invalid:border-destructive relative flex min-h-11 flex-col items-center justify-center gap-2 rounded-lg border p-3 text-center text-sm font-medium transition-[color,box-shadow] outline-none focus-visible:ring-3 disabled:cursor-not-allowed disabled:opacity-50 data-[state=checked]:inset-ring',
        props.class,
      )
    "
  >
    <CheckboxIndicator
      data-slot="checkbox-card-indicator"
      class="absolute top-2 right-2 grid size-5.5 place-items-center rounded-full border-[1.5px] border-foreground bg-primary text-primary-foreground"
    >
      <CheckIcon class="size-3.5" />
    </CheckboxIndicator>
    <slot />
  </CheckboxRoot>
</template>
