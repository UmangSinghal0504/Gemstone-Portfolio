'use client';

import { useEffect, useRef, type ReactElement } from 'react';
import { usePathname, useSearchParams } from 'next/navigation';

import { useAuthSessionOptional, useComparisonOptional } from '@gemstone/ui';

import { trackEvent, trackRouteView } from '../lib/analytics/client';

/**
 * Invisible route + auth + compare instrumentation.
 * Lives in the app shell — does not redesign any marketing page.
 */
export function AnalyticsTracker(): ReactElement | null {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const auth = useAuthSessionOptional();
  const comparison = useComparisonOptional();
  const prevAuth = useRef<string | null>(null);
  const prevCompareIds = useRef<string[]>([]);

  useEffect(() => {
    const search = searchParams?.toString();
    trackRouteView(pathname, search ? `?${search}` : '');
  }, [pathname, searchParams]);

  useEffect(() => {
    if (!auth || auth.status === 'loading') return;
    const key = auth.status === 'authenticated' ? `auth:${auth.customer?.id ?? ''}` : 'guest';
    if (prevAuth.current == null) {
      prevAuth.current = key;
      return;
    }
    if (prevAuth.current === key) return;

    if (key.startsWith('auth:') && prevAuth.current === 'guest') {
      trackEvent('login', { page: pathname, entityType: 'account', entityId: auth.customer?.id });
    }
    if (key === 'guest' && prevAuth.current.startsWith('auth:')) {
      trackEvent('logout', { page: pathname, entityType: 'account' });
    }
    prevAuth.current = key;
  }, [auth, pathname]);

  useEffect(() => {
    if (!comparison?.ready) return;
    const ids = comparison.items.map((item) => item.id);
    const prev = prevCompareIds.current;
    const added = comparison.items.filter((item) => !prev.includes(item.id));
    const removedIds = prev.filter((id) => !ids.includes(id));

    for (const item of added) {
      trackEvent('compare_add', {
        page: pathname,
        entityType: 'compare',
        entityId: item.id,
        entitySlug: item.slug,
        payload: { v: 1, name: item.name },
      });
    }
    for (const id of removedIds) {
      trackEvent('compare_remove', {
        page: pathname,
        entityType: 'compare',
        entityId: id,
      });
    }
    prevCompareIds.current = ids;
  }, [comparison?.ready, comparison?.items, pathname]);

  return null;
}
