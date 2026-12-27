<script setup lang="ts">
import type { TabsListProps } from 'reka-ui'
import type { HTMLAttributes } from 'vue'
import { reactiveOmit } from '@vueuse/core'
import { cn } from '@/lib/utils'
import { TabsList } from 'reka-ui'
import { provide } from 'vue'
import { LIST_CLASSES, TABS_VARIANT, type TabsVariant } from './variants'

const props = withDefaults(
  defineProps<TabsListProps & { class?: HTMLAttributes['class']; variant?: TabsVariant }>(),
  { variant: 'default' },
)
provide(TABS_VARIANT, props.variant)

const delegatedProps = reactiveOmit(props, 'class', 'variant')
</script>

<template>
  <TabsList
    data-slot="tabs-list"
    v-bind="delegatedProps"
    :class="
      cn('scrollbar-none flex h-11 w-full overflow-x-auto', LIST_CLASSES[variant], props.class)
    "
  >
    <slot />
  </TabsList>
</template>
