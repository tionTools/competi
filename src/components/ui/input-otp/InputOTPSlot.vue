<script setup lang="ts">
import type { HTMLAttributes } from 'vue'
import { reactiveOmit } from '@vueuse/core'
import { cn } from '@/lib/utils'
import { useForwardProps } from 'reka-ui'
import { computed } from 'vue'
import { useVueOTPContext } from 'vue-input-otp'

const props = defineProps<{ index: number; class?: HTMLAttributes['class'] }>()

const delegatedProps = reactiveOmit(props, 'class')

const forwarded = useForwardProps(delegatedProps)

const context = useVueOTPContext()

const slot = computed(() => context?.value.slots[props.index])
</script>

<template>
  <div
    v-bind="forwarded"
    data-slot="input-otp-slot"
    :data-active="slot?.isActive"
    :class="
      cn(
        'relative flex h-16 w-[min(3.5rem,15vw)] items-center justify-center rounded-sm border-[1.5px] border-input bg-card text-3xl font-bold tabular-nums',
        'data-[active=true]:border-2 data-[active=true]:border-foreground data-[active=true]:ring-4 data-[active=true]:ring-primary',
        // The whole number is wrong, not the digit under the cursor: all the slots look the same.
        'group-has-aria-invalid/input-otp:border-2 group-has-aria-invalid/input-otp:border-destructive! group-has-aria-invalid/input-otp:bg-destructive/8 group-has-aria-invalid/input-otp:ring-0 group-has-[:focus-visible[aria-invalid]]/input-otp:ring-3 group-has-[:focus-visible[aria-invalid]]/input-otp:ring-destructive/30',
        props.class,
      )
    "
  >
    {{ slot?.char }}
    <div
      v-if="slot?.hasFakeCaret"
      class="pointer-events-none absolute inset-0 flex items-center justify-center"
    >
      <div class="animate-caret-blink bg-foreground h-9 w-0.5 duration-1000" />
    </div>
  </div>
</template>
