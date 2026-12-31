<script setup lang="ts">
import { useI18n } from 'vue-i18n'
import image from '@/assets/404.webp'
import { Button } from '@/components/ui/button'

const { t } = useI18n()
</script>

<template>
  <div class="grid flex-1 auto-rows-fr text-center">
    <img :src="image" alt="" width="1050" height="574" class="h-auto w-full self-end" />
    <div class="grid content-center gap-2">
      <h1 class="heading text-[1.8125rem]">{{ t('notFound.title') }}</h1>
      <p class="text-[1.0625rem]/[1.41] text-balance text-muted-foreground">
        {{ t('notFound.text') }}
      </p>
    </div>
    <Button as-child size="lg" class="self-start">
      <RouterLink :to="{ name: 'home' }" replace>{{ t('notFound.home') }}</RouterLink>
    </Button>
  </div>
</template>
