import { useLocalStorage } from '@vueuse/core'
import { defineStore } from 'pinia'
import { computed } from 'vue'
import type { RouteLocationRaw } from 'vue-router'
import { useCreatorStore } from './creator'
import { useParticipantStore } from './participant'

type Role = 'creator' | 'participant'

/** The same person may both run a competition and take part in one on this device. */
export const useRoleStore = defineStore('role', () => {
  const creatorStore = useCreatorStore()
  const participantStore = useParticipantStore()

  const lastRole = useLocalStorage<Role | ''>('last-role', '')

  /** Null without a saved competition. The server may have ended it meanwhile. */
  const creatorPage = computed<RouteLocationRaw | null>(() =>
    creatorStore.credentials ? { name: 'creator' } : null,
  )
  const participantPage = computed<RouteLocationRaw | null>(() => {
    const number = participantStore.credentials?.competition
    return number ? { name: 'participant', params: { number } } : null
  })
  const lastPage = computed(() =>
    lastRole.value === 'participant'
      ? (participantPage.value ?? creatorPage.value)
      : (creatorPage.value ?? participantPage.value),
  )

  function remember(role: Role) {
    lastRole.value = role
  }

  return { creatorPage, participantPage, lastPage, remember }
})
