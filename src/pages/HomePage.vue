<script setup lang="ts">
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import NumberDialog from '@/components/participant/NumberDialog.vue'
import { Button } from '@/components/participant/ui/button'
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
  <div class="grid gap-8">
    <div class="grid gap-2">
      <h1 class="text-2xl font-semibold">competi.tion</h1>
      <p class="text-muted-foreground">Проводите соревнования с друзьями</p>
    </div>
    <div class="grid gap-4">
      <Button type="button" size="lg" @click="participate">Принять участие</Button>
      <p class="text-center text-muted-foreground">
        Проводите сами?
        <RouterLink
          :to="{ name: 'creator' }"
          class="inline-block py-2 text-foreground underline underline-offset-4"
          >Создайте соревнование</RouterLink
        >
      </p>
    </div>
    <NumberDialog v-model:open="isEnteringNumber" />
  </div>
</template>
