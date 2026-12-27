<script setup lang="ts">
import BackIcon from '@/components/icons/BackIcon.vue'
import { Button } from '@/components/ui/button'

defineProps<{ title: string }>()
</script>

<template>
  <header class="flex items-start gap-1">
    <Button as-child variant="ghost" size="icon" class="-ml-2.5">
      <RouterLink :to="{ name: 'home' }" replace aria-label="На главную">
        <BackIcon class="size-6" />
      </RouterLink>
    </Button>
    <div class="min-w-0 flex-1">
      <slot>
        <h1 class="heading pt-1 text-3xl wrap-anywhere">{{ title }}</h1>
      </slot>
    </div>
  </header>
</template>
