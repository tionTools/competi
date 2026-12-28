<script setup lang="ts">
defineProps<{ names: string[] }>()
</script>

<template>
  <span
    v-for="name in names"
    :key="name"
    class="rounded-sm bg-muted/60 px-1.5 text-[0.8125rem] font-bold text-muted-foreground"
  >
    {{ name }}
  </span>
</template>
