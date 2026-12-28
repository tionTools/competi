<script setup lang="ts">
import type { SwitchRootEmits, SwitchRootProps } from 'reka-ui'
import type { HTMLAttributes } from 'vue'
import { reactiveOmit } from '@vueuse/core'
import { cn } from '@/lib/utils'
import { SwitchRoot, SwitchThumb, useForwardPropsEmits } from 'reka-ui'

const props = defineProps<SwitchRootProps & { class?: HTMLAttributes['class'] }>()
const emits = defineEmits<SwitchRootEmits>()

const delegatedProps = reactiveOmit(props, 'class')

const forwarded = useForwardPropsEmits(delegatedProps, emits)
</script>

<template>
  <SwitchRoot
    data-slot="switch"
    v-bind="forwarded"
    :class="
      cn(
        'inline-flex h-8 w-13 shrink-0 items-center rounded-full border-[1.5px] border-input bg-muted px-0.75 transition-colors outline-offset-3 focus-visible:outline-3 focus-visible:outline-ring disabled:opacity-50 data-[state=checked]:border-foreground data-[state=checked]:bg-foreground',
        props.class,
      )
    "
  >
    <SwitchThumb
      data-slot="switch-thumb"
      class="size-5.75 rounded-full bg-muted-foreground transition-[translate,background-color] data-[state=checked]:translate-x-5 data-[state=checked]:bg-primary motion-reduce:transition-none"
    />
  </SwitchRoot>
</template>
