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
  <div class="grid">
    <h1>
      <img
        :src="logo"
        alt="competi.tion"
        width="1498"
        height="925"
        fetchpriority="high"
        class="-ml-px h-auto w-59"
      />
    </h1>
    <p class="mt-4 max-w-80 text-lg/[1.39]">
      Играйте с друзьями. Мы&nbsp;составим пары и&nbsp;посчитаем очки.
    </p>
    <Button type="button" size="lg" class="mt-7" @click="participate">
      Войти по коду
      <NextIcon data-icon="end" class="size-6" />
    </Button>
    <p class="mt-5 text-center text-muted-foreground">
      Собираете друзей?
      <RouterLink
        :to="{ name: 'creator' }"
        class="ml-1 inline-block py-2.5 font-bold text-foreground underline underline-offset-6"
        >Создать турнир</RouterLink
      >
    </p>
    <NumberDialog v-model:open="isEnteringNumber" />
  </div>
</template>
