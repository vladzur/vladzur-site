import type { RouteRecordRaw } from 'vue-router';
import Home from '@/views/Home.vue';
import Music from '@/views/Music.vue';

export const routes: RouteRecordRaw[] = [
  {
    path: '/',
    name: 'home',
    component: Home,
  },
  {
    path: '/music',
    name: 'music',
    component: Music,
  },
  {
    path: '/:pathMatch(.*)*',
    redirect: '/',
  },
];
