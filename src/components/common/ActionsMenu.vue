<script setup lang="ts">
import type { Component } from 'vue'
import { Menu } from '@lucide/vue'
import { shallowRef, useTemplateRef } from 'vue'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'

export interface MenuAction {
  label: string
  icon: Component
  isDestructive?: boolean
  run: () => void
}

withDefaults(
  defineProps<{ label: string; actions: MenuAction[]; icon?: Component; isRound?: boolean }>(),
  { icon: () => Menu },
)

const trigger = useTemplateRef('trigger')
const chosen = shallowRef<MenuAction | null>(null)

// An action may open a dialog, which on closing returns focus to what had it on opening: that must be
// the button, not a menu item that is about to disappear.
function runChosen(event: Event) {
  if (!chosen.value) return
  event.preventDefault()
  trigger.value?.$el.focus()
  chosen.value.run()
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
        :aria-label="label"
        :class="isRound && 'rounded-full border border-border bg-card'"
      >
        <component :is="icon" class="size-6" />
      </Button>
    </DropdownMenuTrigger>
    <DropdownMenuContent align="end" @close-auto-focus="runChosen">
      <DropdownMenuItem
        v-for="action in actions"
        :key="action.label"
        :variant="action.isDestructive ? 'destructive' : 'default'"
        @select="chosen = action"
      >
        <component :is="action.icon" />
        {{ action.label }}
      </DropdownMenuItem>
    </DropdownMenuContent>
  </DropdownMenu>
</template>
