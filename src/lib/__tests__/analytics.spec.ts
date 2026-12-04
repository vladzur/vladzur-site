import type { Router } from 'vue-router';
import { beforeEach, describe, expect, it, vi } from 'vitest';

const GA_URL = 'https://www.googletagmanager.com/gtag/js?id=G-WHP0LHHRTE';
const HOTJAR_URL = 'https://static.hotjar.com/c/hotjar-2674829.js?sv=6';

function scriptSources(): string[] {
  return Array.from(document.head.querySelectorAll('script')).map(
    (script) => script.src,
  );
}

beforeEach(() => {
  vi.resetModules();
  document.head.innerHTML = '';
  delete window.dataLayer;
  delete window.gtag;
  delete window.hj;
  delete window._hjSettings;
});

describe('analytics', () => {
  it('should inject GA4 and Hotjar only once', async () => {
    const { loadAnalytics } = await import('@/lib/analytics');

    loadAnalytics();
    loadAnalytics();

    const sources = scriptSources();

    expect(sources).toContain(GA_URL);
    expect(sources).toContain(HOTJAR_URL);
    expect(sources).toHaveLength(2);
    expect(window.dataLayer?.some((entry) => (
      Array.isArray(entry) && entry[0] === 'config' && entry[1] === 'G-WHP0LHHRTE'
    ))).toBe(true);
  });

  it('should queue the page view until the analytics is loaded', async () => {
    const analytics = await import('@/lib/analytics');

    analytics.trackPageView('/music');
    expect(scriptSources()).toHaveLength(0);

    analytics.loadAnalytics();

    const pageView = window.dataLayer?.find((entry) => (
      Array.isArray(entry) && entry[0] === 'event' && entry[1] === 'page_view'
    )) as unknown[] | undefined;

    expect(pageView?.[2]).toMatchObject({ page_path: '/music' });
  });

  it('should notify Hotjar on route changes after loading', async () => {
    const analytics = await import('@/lib/analytics');
    const hj = vi.fn();

    analytics.loadAnalytics();
    window.hj = hj;
    analytics.trackPageView('/music');

    expect(hj).toHaveBeenCalledWith('stateChange', '/music');
  });

  it('should not schedule anything when disabled', async () => {
    const { scheduleAnalytics } = await import('@/lib/analytics');
    const afterEach = vi.fn();
    const router = { afterEach } as unknown as Router;

    scheduleAnalytics(router, { enabled: false });

    expect(afterEach).not.toHaveBeenCalled();
    expect(scriptSources()).toHaveLength(0);
  });

  it('should load after the first interaction and track route changes', async () => {
    const analytics = await import('@/lib/analytics');
    const afterEach = vi.fn();
    const router = { afterEach } as unknown as Router;

    analytics.scheduleAnalytics(router, { enabled: true, idleTimeoutMs: 10_000 });

    expect(afterEach).toHaveBeenCalledTimes(1);

    window.dispatchEvent(new Event('pointerdown'));

    expect(scriptSources()).toContain(GA_URL);

    const onRouteChange = afterEach.mock.calls[0]?.[0] as (to: { fullPath: string }) => void;
    onRouteChange({ fullPath: '/music' });

    const pageView = window.dataLayer?.find((entry) => (
      Array.isArray(entry) && entry[0] === 'event' && entry[1] === 'page_view'
    )) as unknown[] | undefined;

    expect(pageView?.[2]).toMatchObject({ page_path: '/music' });
  });
});
