import { START_LOCATION, createRouter, createWebHistory } from 'vue-router'
import MainLayout from '@/layouts/MainLayout.vue'
import { isInstalledApp } from '@/lib/install'
import { useRoleStore } from '@/stores/role'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  scrollBehavior: (_to, _from, savedPosition) => savedPosition ?? { top: 0 },
  routes: [
    {
      path: '/',
      component: MainLayout,
      children: [
        {
          path: '',
          name: 'home',
          component: () => import('@/pages/HomePage.vue'),
          // Only on launch: the links to the home page must keep working.
          beforeEnter: (_to, from) =>
            (from === START_LOCATION && isInstalledApp() && useRoleStore().lastPage) || true,
        },
        {
          path: 'creator',
          name: 'creator',
          component: () => import('@/pages/CreatorPage.vue'),
        },
        {
          path: 'join',
          component: () => import('@/layouts/ParticipantLayout.vue'),
          children: [
            {
              path: '',
              redirect: { name: 'home' },
            },
            {
              path: ':number',
              name: 'participant',
              component: () => import('@/pages/ParticipantPage.vue'),
              props: true,
            },
          ],
        },
        {
          path: ':path(.*)*',
          name: 'not-found',
          component: () => import('@/pages/NotFoundPage.vue'),
        },
      ],
    },
  ],
})

export default router
