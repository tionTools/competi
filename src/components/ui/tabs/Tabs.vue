<script setup lang="ts">
import type { TabsRootEmits, TabsRootProps } from 'reka-ui'
import type { ComponentPublicInstance, HTMLAttributes } from 'vue'
import { reactiveOmit } from '@vueuse/core'
import { cn } from '@/lib/utils'
import { TabsRoot, useForwardPropsEmits } from 'reka-ui'
import { computed, inject, provide, shallowRef, useTemplateRef } from 'vue'
import { STICKY_TABS } from './sticky'

const props = defineProps<TabsRootProps & { class?: HTMLAttributes['class'] }>()
const emits = defineEmits<TabsRootEmits>()

const delegatedProps = reactiveOmit(props, 'class')
const forwarded = useForwardPropsEmits(delegatedProps, emits)

const tabs = useTemplateRef<ComponentPublicInstance>('tabs')
provide(STICKY_TABS, {
  root: computed(() => tabs.value?.$el ?? null),
  end: shallowRef(null),
  outer: inject(STICKY_TABS, null),
})
</script>

<template>
  <TabsRoot
    ref="tabs"
    v-slot="slotProps"
    data-slot="tabs"
    v-bind="forwarded"
    :class="cn('flex flex-col gap-2', props.class)"
  >
    <slot v-bind="slotProps" />
  </TabsRoot>
</template>
