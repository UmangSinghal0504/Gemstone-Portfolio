'use client';

import type { AnalyticsClientEvent, AnalyticsEventType } from '@gemstone/contracts';

type TrackContext = {
  language?: string;
  timezone?: string;
  landingPage?: string;
  referrer?: string;
  utmSource?: string;
  utmMedium?: string;
  utmCampaign?: string;
};

const queue: AnalyticsClientEvent[] = [];
let flushTimer: number | undefined;
let landingCaptured = false;
let cachedUtm: Pick<TrackContext, 'utmSource' | 'utmMedium' | 'utmCampaign' | 'referrer'> = {};

function readUtmFromLocation(): TrackContext {
  if (typeof window === 'undefined') return {};
  const params = new URLSearchParams(window.location.search);
  return {
    utmSource: params.get('utm_source') ?? undefined,
    utmMedium: params.get('utm_medium') ?? undefined,
    utmCampaign: params.get('utm_campaign') ?? undefined,
    referrer: document.referrer || undefined,
  };
}

function ensureContext(): TrackContext {
  if (!landingCaptured && typeof window !== 'undefined') {
    cachedUtm = readUtmFromLocation();
    landingCaptured = true;
  }
  return {
    language: typeof navigator !== 'undefined' ? navigator.language : undefined,
    timezone: typeof Intl !== 'undefined' ? Intl.DateTimeFormat().resolvedOptions().timeZone : undefined,
    landingPage: typeof window !== 'undefined' ? window.location.pathname + window.location.search : undefined,
    referrer: cachedUtm.referrer ?? (typeof document !== 'undefined' ? document.referrer : undefined),
    ...cachedUtm,
  };
}

function flush(): void {
  if (queue.length === 0 || typeof window === 'undefined') return;
  const events = queue.splice(0, 20);
  const context = ensureContext();
  const body = JSON.stringify({ events, ...context });

  try {
    if (typeof navigator !== 'undefined' && typeof navigator.sendBeacon === 'function') {
      const ok = navigator.sendBeacon(
        '/api/analytics/events',
        new Blob([body], { type: 'application/json' }),
      );
      if (ok) return;
    }
  } catch {
    // fall through to fetch
  }

  void fetch('/api/analytics/events', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body,
    credentials: 'same-origin',
    keepalive: true,
  }).catch(() => {
    /* fire-and-forget */
  });
}

function scheduleFlush(): void {
  if (flushTimer != null) return;
  flushTimer = window.setTimeout(() => {
    flushTimer = undefined;
    flush();
  }, 80);
}

/** Queue a first-party analytics event (batched, non-blocking). */
export function trackEvent(
  eventType: AnalyticsEventType,
  partial: Omit<AnalyticsClientEvent, 'eventType'> = {},
): void {
  if (typeof window === 'undefined') return;
  queue.push({
    eventType,
    occurredAt: new Date().toISOString(),
    ...partial,
  });
  if (queue.length >= 8) {
    flush();
    return;
  }
  scheduleFlush();
}

export function trackEvents(events: Array<{ eventType: AnalyticsEventType } & Omit<AnalyticsClientEvent, 'eventType'>>): void {
  for (const event of events) {
    trackEvent(event.eventType, event);
  }
}

/** Infer route-level events from pathname without touching page components. */
export function trackRouteView(pathname: string, search = ''): void {
  const page = `${pathname}${search}`;
  const events: Array<{ eventType: AnalyticsEventType } & Omit<AnalyticsClientEvent, 'eventType'>> = [
    { eventType: 'page_view', page, entityType: 'page' },
  ];

  const gemstone = pathname.match(/^\/gemstones\/([^/]+)\/?$/);
  if (gemstone?.[1]) {
    events.push({
      eventType: 'gemstone_view',
      page,
      entityType: 'gemstone',
      entitySlug: decodeURIComponent(gemstone[1]),
    });
  }

  const collection = pathname.match(/^\/collections\/([^/]+)\/?$/);
  if (collection?.[1]) {
    events.push({
      eventType: 'collection_view',
      page,
      entityType: 'collection',
      entitySlug: decodeURIComponent(collection[1]),
    });
  }

  const journal = pathname.match(/^\/journal\/([^/]+)\/?$/);
  if (journal?.[1]) {
    events.push({
      eventType: 'journal_view',
      page,
      entityType: 'journal',
      entitySlug: decodeURIComponent(journal[1]),
    });
  }

  if (pathname === '/consultation' || pathname.startsWith('/consultation/')) {
    if (pathname === '/consultation') {
      events.push({ eventType: 'consultation_open', page, entityType: 'consultation' });
    }
  }

  if (pathname === '/account' || pathname.startsWith('/account/')) {
    events.push({ eventType: 'account_view', page, entityType: 'account' });
  }

  if (pathname === '/search') {
    const q = new URLSearchParams(search.startsWith('?') ? search.slice(1) : search).get('q');
    if (q?.trim()) {
      events.push({
        eventType: 'search',
        page,
        entityType: 'search',
        entitySlug: q.trim().slice(0, 200),
        payload: { v: 1, q: q.trim().slice(0, 200) },
      });
    }
  }

  trackEvents(events);
}
