<script setup lang="ts">
import image from '@/assets/404.webp'
import HomeIcon from '@/components/icons/HomeIcon.vue'
import { Button } from '@/components/ui/button'
</script>

<template>
  <div class="grid text-center">
    <img :src="image" alt="Ошибка 404" width="696" height="464" class="mx-auto mt-2 h-auto w-58" />
    <h1 class="mt-3 heading text-[1.8125rem]">Страница вне игры</h1>
    <p class="mt-2 text-[1.0625rem]/[1.41] text-balance text-muted-foreground">
      По этой ссылке ничего нет. Проверьте адрес или начните заново.
    </p>
    <Button as-child size="lg" class="mt-7">
      <RouterLink :to="{ name: 'home' }" replace>
        На главную
        <HomeIcon data-icon="end" class="size-6" />
      </RouterLink>
    </Button>
  </div>
</template>
