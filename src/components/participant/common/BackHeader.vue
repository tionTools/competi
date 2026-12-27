<script setup lang="ts">
import { ArrowLeft } from '@lucide/vue'
import { Button } from '@/components/participant/ui/button'

defineProps<{ title: string }>()
</script>

<template>
  <div class="flex items-start gap-1">
    <Button as-child variant="ghost" size="icon" class="-ml-3">
      <RouterLink :to="{ name: 'home' }" replace aria-label="На главную">
        <ArrowLeft class="size-6" />
      </RouterLink>
    </Button>
    <div class="min-w-0 pt-1.5">
      <slot>
        <h1 class="text-2xl font-semibold wrap-anywhere">{{ title }}</h1>
      </slot>
    </div>
  </div>
</template>
