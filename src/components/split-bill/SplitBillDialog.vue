<script setup lang="ts">
import { nextTick, ref, shallowRef, useTemplateRef, watch } from 'vue'
import BackIcon from '@/components/icons/BackIcon.vue'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import type { Competition } from '@/types/shared/competition'
import BillForm from './BillForm.vue'
import BillResult from './BillResult.vue'
import { emptyDraft, type Bill } from './bill'

defineProps<{ competition: Competition }>()
const open = defineModel<boolean>('open', { required: true })
const title = useTemplateRef('title')

/** Survives closing the dialog. */
const draft = ref(emptyDraft())
/** As it was calculated: people who come or leave meanwhile must not change what has been announced. */
const bill = shallowRef<Bill>()

watch(open, () => (bill.value = undefined))

async function show(result?: Bill) {
  bill.value = result
  await nextTick()
  title.value?.$el.focus()
}

// The first field would open the keyboard over the rest of the form.
function focusTitle(event: Event) {
  event.preventDefault()
  title.value?.$el.focus()
}
</script>

<template>
  <Dialog v-model:open="open">
    <DialogContent
      class="max-w-[min(calc(100%-1.5rem),var(--container-md))] grid-cols-[minmax(0,1fr)] grid-rows-[auto_minmax(0,1fr)] gap-3 p-4 max-[23rem]:px-3"
      @open-auto-focus="focusTitle"
    >
      <button
        v-if="bill"
        type="button"
        aria-label="Изменить расчёт"
        class="absolute top-1.5 left-1.5 grid size-11 place-items-center rounded-md focus-visible:outline-3 focus-visible:outline-ring active:bg-accent"
        @click="show()"
      >
        <BackIcon class="size-6" />
      </button>
      <DialogHeader>
        <DialogTitle ref="title" tabindex="-1" class="px-8 outline-none">
          {{ bill ? 'Кто сколько платит' : 'Разделить счёт' }}
        </DialogTitle>
        <DialogDescription class="sr-only">
          Аренда делится между участниками по времени каждого.
        </DialogDescription>
      </DialogHeader>
      <BillForm v-show="!bill" v-model="draft" :competition="competition" @split="show" />
      <BillResult v-if="bill" :bill="bill" :sport="competition.sport" />
    </DialogContent>
  </Dialog>
</template>
