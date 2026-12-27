<script setup lang="ts">
import type { RadioGroupItemProps } from 'reka-ui'
import type { HTMLAttributes } from 'vue'
import { reactiveOmit } from '@vueuse/core'
import { cn } from '@/lib/utils'
import { RadioGroupItem, useForwardProps } from 'reka-ui'

const props = defineProps<RadioGroupItemProps & { class?: HTMLAttributes['class'] }>()

const delegatedProps = reactiveOmit(props, 'class')

const forwardedProps = useForwardProps(delegatedProps)
</script>

<template>
  <RadioGroupItem
    data-slot="radio-group-card"
    v-bind="forwardedProps"
    :class="
      cn(
        'group/card focus-visible:ring-ring/50 data-[state=checked]:border-foreground data-[state=checked]:inset-ring-foreground flex min-h-11 flex-col items-center justify-center gap-2 rounded-lg border p-3 text-center text-sm font-medium transition-[color,box-shadow] outline-none focus-visible:ring-3 disabled:cursor-not-allowed disabled:opacity-50 data-[state=checked]:inset-ring',
        props.class,
      )
    "
  >
    <slot />
  </RadioGroupItem>
</template>
