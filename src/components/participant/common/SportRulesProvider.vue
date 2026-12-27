<script setup lang="ts">
import { ref } from 'vue'
import { Button } from '@/components/participant/ui/button'
import { loadRules, type SportRules } from '@/sports/rules'
import type { Sport } from '@/types/shared/competition'
import RulesScope from '@/components/common/RulesScope.vue'

/** The sport must not change: give the component a `key` where it can. */
const props = defineProps<{ sport: Sport }>()

const rules = ref<SportRules>()
const hasFailed = ref(false)

// A browser may remember a failed import, so only a reload is sure to try again.
const reload = () => location.reload()

loadRules(props.sport).then(
  (loaded) => (rules.value = loaded),
  () => (hasFailed.value = true),
)
</script>

<template>
  <RulesScope v-if="rules" :rules="rules">
    <slot />
  </RulesScope>
  <div v-else-if="hasFailed" class="grid gap-6">
    <p role="alert">Couldn't load the rules. Check your connection and try again.</p>
    <Button type="button" size="lg" @click="reload">Try again</Button>
  </div>
  <p v-else role="status" class="text-muted-foreground">Loading the rules…</p>
</template>
