<script setup lang="ts">
import { provide, ref, shallowRef, watch } from 'vue'
import { Button } from '@/components/ui/button'
import { RULES_KEY, loadRules, type SportRules } from '@/sports/rules'
import type { Sport } from '@/types/shared/competition'

/** Once known, the sport must not change: give the component a `key` where it can. */
const props = defineProps<{ sport: Sport | undefined }>()

const rules = shallowRef<SportRules>()
const hasFailed = ref(false)
provide(RULES_KEY, rules)

// A browser may remember a failed import, so only a reload is sure to try again.
const reload = () => location.reload()

watch(
  () => props.sport,
  (sport) => {
    if (!sport) return
    loadRules(sport).then(
      (loaded) => (rules.value = loaded),
      () => (hasFailed.value = true),
    )
  },
  { immediate: true },
)
</script>

<template>
  <div v-if="hasFailed" class="grid gap-6">
    <p role="alert">Couldn't load the rules. Check your connection and try again.</p>
    <Button type="button" size="lg" @click="reload">Try again</Button>
  </div>
  <slot v-else />
</template>
