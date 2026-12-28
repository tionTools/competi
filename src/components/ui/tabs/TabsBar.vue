<script setup lang="ts">
import {
  unrefElement,
  useElementSize,
  useMutationObserver,
  usePreferredReducedMotion,
  useResizeObserver,
} from '@vueuse/core'
import { TabsIndicator, injectTabsRootContext } from 'reka-ui'
import { computed, inject, onBeforeUnmount, useTemplateRef, watch } from 'vue'
import { STICKY_TABS } from './sticky'
import TabsList from './TabsList.vue'

/** How much of the next tab is seen beside the active one. */
const PEEK = 48

/** Of the sticky bar, in px: `py-2`, which `-my-2` takes back from the layout. */
const PADDING = 8

/** `isSticky` keeps the tabs at the top of the screen, until sticky tabs nested in them come up and push them away. */
const { isSticky } = defineProps<{ isSticky?: boolean }>()

const { modelValue } = injectTabsRootContext()
const sticky = inject(STICKY_TABS)!
const bar = useTemplateRef('bar')
const tabs = useTemplateRef('tabs')
const indicator = useTemplateRef('indicator')
const motion = usePreferredReducedMotion()

function showActive() {
  const list = unrefElement(tabs)
  const tab = list?.querySelector<HTMLElement>('[role=tab][data-state=active]')
  if (!list || !tab) return
  const start = tab.offsetLeft - PEEK
  const end = tab.offsetLeft + tab.offsetWidth + PEEK - list.clientWidth
  const left = Math.min(Math.max(list.scrollLeft, end), start)
  list.scrollTo({ left, behavior: motion.value === 'reduce' ? 'instant' : 'smooth' })
}

// Tabs that stick may be used far down the page: the chosen one opens from its beginning.
function showStart() {
  if (!isSticky || !sticky.root.value) return
  const top = sticky.root.value.getBoundingClientRect().top - PADDING
  if (top < 0) window.scrollBy({ top, behavior: 'instant' })
}

watch(
  modelValue,
  () => {
    showActive()
    showStart()
  },
  { flush: 'post' },
)

const { height } = useElementSize(bar, undefined, { box: 'border-box' })

// A sticky element never leaves its parent, so the pushed bar gets a parent that ends where the nested tabs
// begin. Everything after it is pulled back up over that parent.
const reach = computed(() => {
  const end = sticky.end.value
  if (!isSticky || end === null) return undefined
  return { height: `${end}px`, marginBottom: `${height.value - end - PADDING}px` }
})

// Whatever moves the nested tabs changes the height of one of the two.
useResizeObserver(
  () => (isSticky && sticky.outer ? [sticky.root.value, sticky.outer.root.value] : []),
  () => {
    const own = sticky.root.value
    const outer = sticky.outer?.root.value
    if (!own || !outer || !sticky.outer) return
    sticky.outer.end.value = own.getBoundingClientRect().top - outer.getBoundingClientRect().top
  },
)
onBeforeUnmount(() => {
  if (isSticky && sticky.outer) sticky.outer.end.value = null
})

// A tab or a badge that came or went moves the active one without resizing it, which the indicator doesn't notice.
useMutationObserver(
  tabs,
  (mutations) => {
    indicator.value?.updateIndicatorStyle()
    if (mutations.some(({ target }) => target === unrefElement(tabs))) showActive()
  },
  { childList: true, subtree: true },
)
</script>

<template>
  <div :class="reach ? 'pointer-events-none relative z-1 -mt-2' : 'contents'" :style="reach">
    <div
      ref="bar"
      :data-sticky-tabs="isSticky ? '' : undefined"
      :class="[
        isSticky && 'pointer-events-auto sticky top-0 z-1 bg-background py-2',
        isSticky && !reach && '-my-2',
      ]"
    >
      <div class="rounded-lg bg-muted p-1">
        <TabsList ref="tabs" variant="solid">
          <TabsIndicator
            ref="indicator"
            class="absolute inset-y-0 left-0 w-(--reka-tabs-indicator-size) translate-x-(--reka-tabs-indicator-position) rounded-md bg-foreground ease-out motion-safe:transition-[translate,width] motion-safe:duration-250"
          />
          <slot />
        </TabsList>
      </div>
    </div>
  </div>
</template>
