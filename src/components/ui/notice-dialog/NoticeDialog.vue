<script setup lang="ts">
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog'
import { buttonVariants } from '@/components/ui/button'

withDefaults(
  defineProps<{ title: string; description: string; picture?: string; closeLabel?: string }>(),
  { picture: undefined, closeLabel: 'Понятно' },
)

const open = defineModel<boolean>('open', { required: true })
</script>

<template>
  <AlertDialog v-model:open="open">
    <AlertDialogContent class="grid-cols-[minmax(0,1fr)] p-5">
      <AlertDialogHeader>
        <img v-if="picture" :src="picture" alt="" class="mx-auto h-19 w-auto" />
        <AlertDialogTitle>{{ title }}</AlertDialogTitle>
        <AlertDialogDescription class="text-base/snug text-balance">{{
          description
        }}</AlertDialogDescription>
      </AlertDialogHeader>
      <AlertDialogFooter>
        <AlertDialogAction :class="buttonVariants({ size: 'lg' })">{{
          closeLabel
        }}</AlertDialogAction>
      </AlertDialogFooter>
    </AlertDialogContent>
  </AlertDialog>
</template>
