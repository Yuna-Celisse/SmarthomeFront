import { createRouter, createWebHashHistory } from 'vue-router';
import type { RouteRecordRaw } from 'vue-router';

const routes: RouteRecordRaw[] = [
  {
    path: '/',
    name: 'Dashboard',
    component: () => import('@/views/DashboardView.vue'),
    meta: { title: 'Dashboard', icon: 'Monitor' },
  },
  {
    path: '/light',
    name: 'Light',
    component: () => import('@/views/LightControlView.vue'),
    meta: { title: 'Light Control', icon: 'Sunny' },
  },
  {
    path: '/fan',
    name: 'Fan',
    component: () => import('@/views/FanControlView.vue'),
    meta: { title: 'Fan Control', icon: 'WindPower' },
  },
  {
    path: '/alarm',
    name: 'Alarm',
    component: () => import('@/views/AlarmControlView.vue'),
    meta: { title: 'Alarm', icon: 'WarningFilled' },
  },
  {
    path: '/:pathMatch(.*)*',
    redirect: '/',
  },
];

const router = createRouter({
  history: createWebHashHistory(),
  routes,
});

router.afterEach((to) => {
  document.title = `${to.meta.title || 'SmartHome'} — SmartHome`;
});

export default router;
