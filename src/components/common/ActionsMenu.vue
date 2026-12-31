<script setup lang="ts">
import type { Component } from 'vue'
import { shallowRef, useTemplateRef } from 'vue'
import MenuIcon from '@/components/icons/MenuIcon.vue'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'

export interface MenuAction {
  label: string
  icon: Component
  isDestructive?: boolean
  isDisabled?: boolean
  run: () => void
}

/** Without an `icon` it is the page's own menu. */
defineProps<{
  actions: MenuAction[]
  icon?: Component
  isDisabled?: boolean
}>()
defineSlots<{
  header?(): unknown
  /** A group of its own, above the destructive actions. An item that opens a dialog must do it through `choose`. */
  more?(props: { choose: (run: () => void) => void }): unknown
}>()

const trigger = useTemplateRef('trigger')
const chosen = shallowRef<(() => void) | null>(null)

// An action may open a dialog, which on closing returns focus to what had it on opening: that must be
// the button, not a menu item that is about to disappear.
function runChosen(event: Event) {
  if (!chosen.value) return
  event.preventDefault()
  trigger.value?.$el.focus()
  chosen.value()
  chosen.value = null
}
</script>

<template>
  <DropdownMenu>
    <DropdownMenuTrigger as-child>
      <Button
        ref="trigger"
        type="button"
        variant="ghost"
        size="icon"
        class="data-[state=open]:border-foreground data-[state=open]:bg-primary"
        :disabled="isDisabled"
        :class="{ 'rounded-full border border-border bg-card': !icon }"
      >
        <component :is="icon ?? MenuIcon" class="size-6" />
      </Button>
    </DropdownMenuTrigger>
    <DropdownMenuContent
      align="end"
      :collision-padding="12"
      class="max-w-(--reka-dropdown-menu-content-available-width) min-w-60"
      @close-auto-focus="runChosen"
    >
      <template v-if="$slots.header">
        <DropdownMenuLabel><slot name="header" /></DropdownMenuLabel>
        <DropdownMenuSeparator />
      </template>
      <template v-for="action in actions" :key="action.label">
        <template v-if="action.isDestructive">
          <template v-if="$slots.more">
            <DropdownMenuSeparator />
            <slot name="more" :choose="(run) => (chosen = run)" />
          </template>
          <DropdownMenuSeparator />
        </template>
        <DropdownMenuItem
          :disabled="action.isDisabled"
          :variant="action.isDestructive ? 'destructive' : 'default'"
          @select="chosen = action.run"
        >
          <component :is="action.icon" />
          {{ action.label }}
        </DropdownMenuItem>
      </template>
    </DropdownMenuContent>
  </DropdownMenu>
</template>
