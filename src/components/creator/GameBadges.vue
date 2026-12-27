<script setup lang="ts">
defineProps<{ names: string[] }>()
</script>

<template>
  <span
    v-for="name in names"
    :key="name"
    class="rounded-full bg-muted px-2 py-0.5 text-xs font-normal text-muted-foreground"
  >
    {{ name }}
  </span>
</template>
