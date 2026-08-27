'use client';

import { Suspense, useEffect, useMemo, type ReactElement, type ReactNode } from 'react';

import type { WishlistItemDto } from '@gemstone/contracts';
import { createWishlistService } from '@gemstone/core/client';
import {
  AuthSessionProvider,
  ComparisonProvider,
  ComparisonToastHost,
  StickyComparisonBar,
  WishlistProvider,
  WishlistToastHost,
  createLocalStorageWishlistRepository,
  readWishlistStorage,
  writeWishlistStorage,
  useAuthSessionOptional,
  useComparisonOptional,
  cn,
  type WishlistApi,
} from '@gemstone/ui';

import { AnalyticsTracker } from './AnalyticsTracker';
import { trackEvent } from '../lib/analytics/client';

function withWishlistTracking(api: WishlistApi): WishlistApi {
  return {
    list: () => api.list(),
    async add(item) {
      const before = await api.list();
      const next = await api.add(item);
      if (!before.some((row) => row.id === item.id) && next.some((row) => row.id === item.id)) {
        trackEvent('wishlist_add', {
          page: typeof window !== 'undefined' ? window.location.pathname : undefined,
          entityType: 'wishlist',
          entityId: item.id,
          entitySlug: item.slug,
          payload: { v: 1, name: item.name },
        });
      }
      return next;
    },
    async removeById(id) {
      const next = await api.removeById(id);
      trackEvent('wishlist_remove', {
        page: typeof window !== 'undefined' ? window.location.pathname : undefined,
        entityType: 'wishlist',
        entityId: id,
      });
      return next;
    },
    clear: () => api.clear(),
  };
}

function createRemoteWishlistApi(): WishlistApi {
  async function readRemote(): Promise<WishlistItemDto[]> {
    const response = await fetch('/api/account/wishlist', { credentials: 'same-origin' });
    if (!response.ok) return readWishlistStorage();
    const data = (await response.json()) as { items?: WishlistItemDto[] };
    return data.items ?? [];
  }

  async function writeRemote(items: WishlistItemDto[]): Promise<WishlistItemDto[]> {
    const response = await fetch('/api/account/wishlist', {
      method: 'PUT',
      credentials: 'same-origin',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ items }),
    });
    if (!response.ok) return items;
    const data = (await response.json()) as { items?: WishlistItemDto[] };
    return data.items ?? items;
  }

  return {
    list: () => readRemote(),
    async add(item) {
      const current = await readRemote();
      if (current.some((row) => row.id === item.id)) return current;
      return writeRemote([item, ...current]);
    },
    async removeById(id) {
      const current = await readRemote();
      return writeRemote(current.filter((row) => row.id !== id));
    },
    async clear() {
      await writeRemote([]);
    },
  };
}

function WishlistAuthBridge({ children }: { children: ReactNode }): ReactElement {
  const auth = useAuthSessionOptional();
  const authenticated = auth?.status === 'authenticated';

  useEffect(() => {
    if (!authenticated || !auth) return;
    const guest = readWishlistStorage();
    if (guest.length === 0) return;
    void auth.syncWishlistFromGuest(guest).then((merged) => {
      if (merged) writeWishlistStorage([]);
    });
  }, [authenticated, auth]);

  const wishlistApi = useMemo(() => {
    const base = authenticated
      ? createWishlistService({ wishlist: createRemoteWishlistApi() })
      : createWishlistService({ wishlist: createLocalStorageWishlistRepository() });
    return withWishlistTracking(base);
  }, [authenticated]);

  return (
    <WishlistProvider key={authenticated ? 'auth' : 'guest'} api={wishlistApi}>
      {children}
    </WishlistProvider>
  );
}

function ComparisonShellInner({
  header,
  children,
}: {
  header?: ReactNode;
  children: ReactNode;
}): ReactElement {
  const comparison = useComparisonOptional();
  const pad = comparison && comparison.count > 0;

  return (
    <>
      <Suspense fallback={null}>
        <AnalyticsTracker />
      </Suspense>
      {header}
      <div className={cn(pad && 'pb-28')}>{children}</div>
      <StickyComparisonBar />
      <ComparisonToastHost />
      <WishlistToastHost />
    </>
  );
}

export interface ComparisonShellProps {
  children: ReactNode;
  header?: ReactNode;
}

/**
 * Client shell for auth session, wishlist, comparison tray, and intelligence beacons.
 * Guest wishlist uses localStorage; signed-in wishlist syncs via AuthService APIs.
 */
export function ComparisonShell({ children, header }: ComparisonShellProps): ReactElement {
  return (
    <AuthSessionProvider>
      <WishlistAuthBridge>
        <ComparisonProvider>
          <ComparisonShellInner header={header}>{children}</ComparisonShellInner>
        </ComparisonProvider>
      </WishlistAuthBridge>
    </AuthSessionProvider>
  );
}
