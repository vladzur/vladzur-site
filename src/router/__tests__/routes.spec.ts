import { createMemoryHistory, createRouter } from 'vue-router';
import { describe, expect, it } from 'vitest';
import { routes } from '@/router';

describe('routes', () => {
  it('should expose the public routes', () => {
    expect(routes).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ path: '/', name: 'home' }),
        expect.objectContaining({ path: '/music', name: 'music' }),
      ]),
    );
  });

  it('should redirect unknown routes to the home page', async () => {
    const router = createRouter({
      history: createMemoryHistory(),
      routes,
    });

    await router.push('/unknown-route');
    await router.isReady();

    expect(router.currentRoute.value.path).toBe('/');
  });

  it('should resolve the music route', async () => {
    const router = createRouter({
      history: createMemoryHistory(),
      routes,
    });

    await router.push('/music');
    await router.isReady();

    expect(router.currentRoute.value.name).toBe('music');
  });
});
