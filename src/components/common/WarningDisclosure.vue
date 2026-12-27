<script setup lang="ts">
import { ChevronDown, TriangleAlert } from '@lucide/vue'
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion'

defineProps<{ title: string }>()
</script>

<template>
  <Accordion
    type="single"
    collapsible
    class="rounded-md bg-warning px-3 text-sm text-warning-foreground"
  >
    <AccordionItem value="text">
      <AccordionTrigger class="items-center gap-2 py-3 hover:no-underline">
        <span class="flex min-w-0 items-center gap-2">
          <TriangleAlert class="size-5 shrink-0" />
          {{ title }}
        </span>
        <template #icon>
          <ChevronDown class="size-4 shrink-0 transition-transform duration-200" />
        </template>
      </AccordionTrigger>
      <AccordionContent class="pb-3 pl-7"><slot /></AccordionContent>
    </AccordionItem>
  </Accordion>
</template>
