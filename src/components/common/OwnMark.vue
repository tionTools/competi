<script setup lang="ts">
defineProps<{ isPair: boolean }>()
</script>

<template>
  <span
    class="block w-max shrink-0 rounded-sm bg-primary px-1.75 py-px text-[0.9375rem]/snug font-bold"
  >
    {{ isPair ? 'Ваша пара' : 'Вы' }}
  </span>
</template>
