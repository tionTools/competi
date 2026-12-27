import { createRouter, createWebHistory } from 'vue-router'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  scrollBehavior: (_to, _from, savedPosition) => savedPosition ?? { top: 0 },
  routes: [
    {
      path: '/creator',
      component: () => import('@/layouts/CreatorLayout.vue'),
      children: [
        {
          path: '',
          name: 'creator',
          component: () => import('@/pages/CreatorPage.vue'),
        },
      ],
    },
    {
      path: '/',
      component: () => import('@/layouts/PublicLayout.vue'),
      children: [
        {
          path: '',
          name: 'home',
          component: () => import('@/pages/HomePage.vue'),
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
