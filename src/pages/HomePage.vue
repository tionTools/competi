<script setup lang="ts">
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import logo from '@/assets/logo.svg'
import NextIcon from '@/components/icons/NextIcon.vue'
import NumberDialog from '@/components/participant/NumberDialog.vue'
import { Button } from '@/components/ui/button'
import { useParticipantStore } from '@/stores/participant'

const participantStore = useParticipantStore()
const router = useRouter()
const isEnteringNumber = ref(false)

function participate() {
  const current = participantStore.credentials?.competition
  if (current) router.push({ name: 'participant', params: { number: current } })
  else isEnteringNumber.value = true
}
</script>

<template>
  <div class="-my-6 grid flex-1 auto-rows-fr text-center">
    <div class="grid place-items-center band-primary pt-3 pb-6">
      <img
        :src="logo"
        alt="competi.tion"
        width="1498"
        height="925"
        fetchpriority="high"
        class="h-auto w-[min(17.5rem,42svh)]"
      />
    </div>
    <div class="grid content-end gap-2 pt-4 pb-7">
      <h1 class="heading text-[1.8125rem]">Кто сегодня в&nbsp;игре?</h1>
      <p class="text-lg/[1.39] text-balance">
        Играйте с друзьями. Мы&nbsp;составим пары и&nbsp;посчитаем очки.
      </p>
    </div>
    <div class="grid content-start gap-5 pb-6">
      <Button type="button" size="lg" @click="participate">
        Войти по коду
        <NextIcon data-icon="end" class="size-6" />
      </Button>
      <p class="text-muted-foreground">
        Собираете друзей?
        <RouterLink
          :to="{ name: 'creator' }"
          class="ml-1 inline-block py-2.5 font-bold text-foreground underline underline-offset-6"
          >Создать турнир</RouterLink
        >
      </p>
    </div>
    <NumberDialog v-model:open="isEnteringNumber" />
  </div>
</template>
