'use client';

import type { ReactElement } from 'react';

import { cn } from '../utils/cn';
import { useWishlistOptional } from './WishlistContext';
import { WISHLIST_PATH } from './wishlist-state';

export interface WishlistBadgeProps {
  className?: string;
}

/** Header wishlist icon with live count badge. */
export function WishlistBadge({ className }: WishlistBadgeProps): ReactElement {
  const wishlist = useWishlistOptional();
  const count = wishlist?.ready ? wishlist.count : 0;
  const label = count > 0 ? `Wishlist, ${count} saved` : 'Wishlist';

  return (
    <a
      href={WISHLIST_PATH}
      aria-label={label}
      className={cn(
        'relative inline-flex h-11 w-11 items-center justify-center text-muted transition-colors hover:text-ink',
        'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold focus-visible:ring-offset-2 focus-visible:ring-offset-ivory',
        className,
      )}
    >
      <svg
        aria-hidden="true"
        viewBox="0 0 24 24"
        className="h-5 w-5"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          d="M12 20s-7-4.35-7-9.25A4.25 4.25 0 0 1 12 7.2a4.25 4.25 0 0 1 7 3.55C19 15.65 12 20 12 20z"
        />
      </svg>
      {count > 0 ? (
        <span
          aria-hidden="true"
          className="absolute right-1.5 top-1.5 inline-flex min-h-4 min-w-4 items-center justify-center rounded-full bg-ink px-1 text-[0.6rem] font-medium leading-none text-ivory"
        >
          {count > 99 ? '99+' : count}
        </span>
      ) : null}
    </a>
  );
}
