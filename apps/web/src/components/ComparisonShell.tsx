'use client';

import { useMemo, type ReactElement, type ReactNode } from 'react';

import { createWishlistService } from '@gemstone/core/client';
import {
  ComparisonProvider,
  ComparisonToastHost,
  StickyComparisonBar,
  WishlistProvider,
  WishlistToastHost,
  createLocalStorageWishlistRepository,
  useComparisonOptional,
  cn,
} from '@gemstone/ui';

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
  /** Rendered inside providers so header badges can read wishlist/compare state. */
  header?: ReactNode;
}

/**
 * Client shell for wishlist + comparison tray across public site routes.
 * Wishlist uses WishlistService → localStorage repository (swappable later).
 */
export function ComparisonShell({ children, header }: ComparisonShellProps): ReactElement {
  const wishlistApi = useMemo(
    () => createWishlistService({ wishlist: createLocalStorageWishlistRepository() }),
    [],
  );

  return (
    <WishlistProvider api={wishlistApi}>
      <ComparisonProvider>
        <ComparisonShellInner header={header}>{children}</ComparisonShellInner>
      </ComparisonProvider>
    </WishlistProvider>
  );
}
