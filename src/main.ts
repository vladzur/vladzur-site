import { ViteSSG } from 'vite-ssg';
import App from './App.vue';
import { scheduleAnalytics } from '@/lib/analytics';
import { routes } from '@/router';

export const createApp = ViteSSG(
  App,
  {
    routes,
    base: import.meta.env.BASE_URL,
  },
  ({ router }) => {
    if (!import.meta.env.SSR) {
      scheduleAnalytics(router);
    }
  },
  { hydration: true },
);
