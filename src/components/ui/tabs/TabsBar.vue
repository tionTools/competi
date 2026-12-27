<script setup lang="ts">
import { unrefElement, useMutationObserver } from '@vueuse/core'
import { TabsIndicator, injectTabsRootContext } from 'reka-ui'
import { useTemplateRef, watch } from 'vue'
import TabsList from './TabsList.vue'

/** How much of the next tab is seen beside the active one. */
const PEEK = 48

const { modelValue } = injectTabsRootContext()
const tabs = useTemplateRef('tabs')
const indicator = useTemplateRef('indicator')

function showActive() {
  const list = unrefElement(tabs)
  const tab = list?.querySelector<HTMLElement>('[role=tab][data-state=active]')
  if (!list || !tab) return
  const start = tab.offsetLeft - PEEK
  const end = tab.offsetLeft + tab.offsetWidth + PEEK - list.clientWidth
  const left = Math.min(Math.max(list.scrollLeft, end), start)
  const isCalm = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  list.scrollTo({ left, behavior: isCalm ? 'instant' : 'smooth' })
}

watch(modelValue, showActive, { flush: 'post' })

// A tab that came or went moves the active one without resizing it, which the indicator doesn't notice.
useMutationObserver(
  tabs,
  () => {
    indicator.value?.updateIndicatorStyle()
    showActive()
  },
  { childList: true },
)
</script>

<template>
  <div class="rounded-lg bg-muted p-1">
    <TabsList ref="tabs" variant="solid">
      <TabsIndicator
        ref="indicator"
        class="absolute inset-y-0 left-0 w-(--reka-tabs-indicator-size) translate-x-(--reka-tabs-indicator-position) rounded-md bg-foreground ease-out motion-safe:transition-[translate,width] motion-safe:duration-250"
      />
      <slot />
    </TabsList>
  </div>
</template>
