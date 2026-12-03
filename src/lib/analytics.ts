import type { Router } from 'vue-router';

const GA_MEASUREMENT_ID = 'G-WHP0LHHRTE';
const HOTJAR_SITE_ID = 2674829;
const DEFAULT_IDLE_TIMEOUT_MS = 2500;

interface AnalyticsOptions {
  enabled?: boolean;
  idleTimeoutMs?: number;
}

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
    hj?: (...args: unknown[]) => void;
    _hjSettings?: { hjid: number; hjsv: number };
  }
}

let loaded = false;
let pendingPath: string | null = null;

/** Inserta un script externo sin bloquear el render. */
function appendScript(src: string): void {
  const script = document.createElement('script');
  script.async = true;
  script.src = src;
  document.head.appendChild(script);
}

/** Carga GA4 y Hotjar una sola vez. */
export function loadAnalytics(): void {
  if (typeof window === 'undefined' || loaded) {
    return;
  }

  loaded = true;

  try {
    window.dataLayer = window.dataLayer ?? [];
    window.gtag = function gtag(...args: unknown[]): void {
      window.dataLayer?.push(args);
    };
    window.gtag('js', new Date());
    window.gtag('config', GA_MEASUREMENT_ID, { send_page_view: false });
    appendScript(`https://www.googletagmanager.com/gtag/js?id=${GA_MEASUREMENT_ID}`);

    window._hjSettings = { hjid: HOTJAR_SITE_ID, hjsv: 6 };
    appendScript(`https://static.hotjar.com/c/hotjar-${HOTJAR_SITE_ID}.js?sv=6`);

    if (pendingPath) {
      trackPageView(pendingPath);
      pendingPath = null;
    }
  } catch (error) {
    // Un fallo de un tercero no debe interrumpir la aplicación.
    console.warn('No se pudo inicializar la analítica.', error);
  }
}

/** Registra una vista de página; si la analítica aún no cargó, la deja pendiente. */
export function trackPageView(path: string): void {
  if (typeof window === 'undefined') {
    return;
  }

  if (!loaded) {
    pendingPath = path;
    return;
  }

  window.gtag?.('event', 'page_view', {
    page_path: path,
    page_location: window.location.href,
    page_title: document.title,
  });
  window.hj?.('stateChange', path);
}

function scheduleIdle(callback: () => void, timeout: number): void {
  if ('requestIdleCallback' in window) {
    window.requestIdleCallback(callback, { timeout });
    return;
  }

  globalThis.setTimeout(callback, timeout);
}

/** Programa la analítica para después del primer render o de una interacción. */
export function scheduleAnalytics(router: Router, options: AnalyticsOptions = {}): void {
  if (typeof window === 'undefined') {
    return;
  }

  const {
    enabled = import.meta.env.PROD,
    idleTimeoutMs = DEFAULT_IDLE_TIMEOUT_MS,
  } = options;

  if (!enabled) {
    return;
  }

  let started = false;
  const start = (): void => {
    if (started) {
      return;
    }

    started = true;
    loadAnalytics();
  };

  router.afterEach((to) => {
    trackPageView(to.fullPath);
  });

  const interactionEvents = ['pointerdown', 'keydown', 'scroll'] as const;
  const onInteraction = (): void => {
    interactionEvents.forEach((eventName) => {
      window.removeEventListener(eventName, onInteraction);
    });
    start();
  };

  interactionEvents.forEach((eventName) => {
    window.addEventListener(eventName, onInteraction, { passive: true, once: true });
  });

  if (document.readyState === 'complete') {
    scheduleIdle(start, idleTimeoutMs);
  } else {
    window.addEventListener('load', () => scheduleIdle(start, idleTimeoutMs), { once: true });
  }
}
