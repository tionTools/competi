<script setup lang="ts">
import { Button } from '@/components/participant/ui/button'
</script>

<template>
  <div class="grid gap-8 pt-16 text-center">
    <div class="grid gap-2">
      <p class="text-7xl font-semibold text-muted-foreground" aria-hidden="true">404</p>
      <h1 class="text-2xl font-semibold">Такой страницы нет</h1>
      <p class="text-muted-foreground">Проверьте ссылку или начните с главной.</p>
    </div>
    <Button as-child size="lg">
      <RouterLink :to="{ name: 'home' }" replace>На главную</RouterLink>
    </Button>
  </div>
</template>
