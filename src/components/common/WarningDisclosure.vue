<script setup lang="ts">
import type { Component } from 'vue'
import ChevronIcon from '@/components/icons/ChevronIcon.vue'
import WarningIcon from '@/components/icons/WarningIcon.vue'
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion'

withDefaults(defineProps<{ title: string; icon?: Component; isOpen?: boolean }>(), {
  icon: () => WarningIcon,
})
</script>

<template>
  <Accordion
    type="single"
    collapsible
    :default-value="isOpen ? 'text' : undefined"
    class="rounded-lg bg-warning px-4 text-warning-foreground"
  >
    <AccordionItem value="text">
      <AccordionTrigger class="items-center gap-2 py-3.5 text-base/snug hover:no-underline">
        <span class="flex min-w-0 items-center gap-3">
          <component :is="icon" class="size-6 shrink-0" />
          <span class="text-balance">{{ title }}</span>
        </span>
        <template #icon>
          <ChevronIcon class="size-5 shrink-0 transition-transform duration-200" />
        </template>
      </AccordionTrigger>
      <AccordionContent class="pb-4 pl-9 text-[0.9375rem]/normal"><slot /></AccordionContent>
    </AccordionItem>
  </Accordion>
</template>
