<script setup lang="ts">
import { useI18n } from 'vue-i18n'
import WarningIcon from '@/components/icons/WarningIcon.vue'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog'
import { buttonVariants } from '@/components/ui/button'

withDefaults(
  defineProps<{
    title: string
    description: string
    /** What can't be undone. */
    warning?: string
    confirmLabel: string
    cancelLabel?: string
  }>(),
  { warning: undefined, cancelLabel: undefined },
)
defineEmits<{ confirm: [] }>()

const { t } = useI18n()

const open = defineModel<boolean>('open', { required: true })
</script>

<template>
  <AlertDialog v-model:open="open">
    <AlertDialogContent class="grid-cols-[minmax(0,1fr)] p-5">
      <AlertDialogHeader>
        <AlertDialogTitle>{{ title }}</AlertDialogTitle>
        <AlertDialogDescription as="div" class="grid gap-4 text-base/snug">
          <p class="text-balance">{{ description }}</p>
          <p
            v-if="warning"
            class="flex items-center gap-3 rounded-lg bg-destructive/10 px-3.5 py-3 text-left font-bold text-destructive"
          >
            <WarningIcon class="size-6 shrink-0" />
            {{ warning }}
          </p>
        </AlertDialogDescription>
      </AlertDialogHeader>
      <AlertDialogFooter class="flex-col gap-3">
        <AlertDialogCancel :class="[buttonVariants({ size: 'lg' }), 'whitespace-normal']">{{
          cancelLabel ?? t('common.back')
        }}</AlertDialogCancel>
        <AlertDialogAction
          :class="[
            buttonVariants({ variant: 'destructive', size: 'lg' }),
            'px-3 whitespace-normal shadow-none active:translate-y-0 active:shadow-none',
          ]"
          @click="$emit('confirm')"
        >
          {{ confirmLabel }}
        </AlertDialogAction>
      </AlertDialogFooter>
    </AlertDialogContent>
  </AlertDialog>
</template>
