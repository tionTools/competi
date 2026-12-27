<script setup lang="ts">
import image from '@/assets/404.webp'
import HomeIcon from '@/components/icons/HomeIcon.vue'
import { Button } from '@/components/ui/button'
</script>

<template>
  <div class="grid flex-1 auto-rows-fr text-center">
    <img :src="image" alt="Ошибка 404" width="1050" height="574" class="h-auto w-full self-end" />
    <div class="grid content-center gap-2">
      <h1 class="heading text-[1.8125rem]">Страница вне игры</h1>
      <p class="text-[1.0625rem]/[1.41] text-balance text-muted-foreground">
        По этой ссылке ничего нет. Проверьте адрес или начните заново.
      </p>
    </div>
    <Button as-child size="lg" class="self-start">
      <RouterLink :to="{ name: 'home' }" replace>
        На главную
        <HomeIcon data-icon="end" class="size-6" />
      </RouterLink>
    </Button>
  </div>
</template>
