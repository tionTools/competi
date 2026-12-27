<script setup lang="ts">
import { provide } from 'vue'
import { RULES_KEY, type SportRules } from '@/sports/rules'

const props = defineProps<{ rules: SportRules }>()

provide(RULES_KEY, props.rules)
</script>

<template>
  <slot />
</template>
