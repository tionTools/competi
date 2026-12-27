<script setup lang="ts">
import type { TabsTriggerProps } from 'reka-ui'
import type { HTMLAttributes } from 'vue'
import { reactiveOmit } from '@vueuse/core'
import { cn } from '@/lib/utils'
import { TabsTrigger, useForwardProps } from 'reka-ui'
import { inject } from 'vue'
import { TABS_VARIANT, TRIGGER_CLASSES } from './variants'

const props = defineProps<TabsTriggerProps & { class?: HTMLAttributes['class'] }>()

const variant = inject(TABS_VARIANT, 'default')

const delegatedProps = reactiveOmit(props, 'class')

const forwardedProps = useForwardProps(delegatedProps)
</script>

<template>
  <TabsTrigger
    data-slot="tabs-trigger"
    :class="
      cn(
        'focus-visible:ring-ring/50 inline-flex h-full shrink-0 items-center gap-1.5 text-sm font-medium whitespace-nowrap outline-none transition-[color,box-shadow] focus-visible:ring-3 focus-visible:ring-inset disabled:pointer-events-none disabled:opacity-50',
        TRIGGER_CLASSES[variant],
        props.class,
      )
    "
    v-bind="forwardedProps"
  >
    <slot />
  </TabsTrigger>
</template>
