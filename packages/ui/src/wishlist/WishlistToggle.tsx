'use client';

import type { ReactElement } from 'react';

import type { GemstoneCardDto } from '@gemstone/contracts';

import { Button } from '../primitives/Button';
import { cn } from '../utils/cn';
import { useWishlistOptional } from './WishlistContext';

export interface WishlistToggleProps {
  gemstone: GemstoneCardDto;
  variant?: 'icon' | 'button';
  className?: string;
}

function HeartIcon({ filled }: { filled: boolean }): ReactElement {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      className="h-5 w-5"
      fill={filled ? 'currentColor' : 'none'}
      stroke="currentColor"
      strokeWidth="1.5"
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M12 20s-7-4.35-7-9.25A4.25 4.25 0 0 1 12 7.2a4.25 4.25 0 0 1 7 3.55C19 15.65 12 20 12 20z"
      />
    </svg>
  );
}

/** Add / remove a gemstone from the wishlist (heart control). */
export function WishlistToggle({
  gemstone,
  variant = 'icon',
  className,
}: WishlistToggleProps): ReactElement | null {
  const wishlist = useWishlistOptional();
  if (!wishlist) return null;

  const saved = wishlist.isSaved(gemstone.id);
  const label = saved ? `Remove ${gemstone.name} from wishlist` : `Save ${gemstone.name} to wishlist`;

  if (variant === 'button') {
    return (
      <Button
        type="button"
        variant={saved ? 'primary' : 'outline'}
        size="lg"
        className={cn('min-w-[14rem]', className)}
        aria-pressed={saved}
        aria-label={label}
        onClick={() => {
          void wishlist.toggle(gemstone);
        }}
      >
        <HeartIcon filled={saved} />
        {saved ? 'Saved' : 'Save to wishlist'}
      </Button>
    );
  }

  return (
    <button
      type="button"
      aria-label={label}
      aria-pressed={saved}
      onClick={(event) => {
        event.preventDefault();
        event.stopPropagation();
        void wishlist.toggle(gemstone);
      }}
      className={cn(
        'inline-flex h-10 w-10 items-center justify-center rounded-full border border-ink/10 bg-ivory/90 text-ink shadow-sm backdrop-blur-sm transition-all duration-300',
        'hover:border-gold hover:text-gold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold focus-visible:ring-offset-2 focus-visible:ring-offset-ivory',
        saved && 'border-gold text-gold motion-safe:scale-105',
        className,
      )}
    >
      <HeartIcon filled={saved} />
    </button>
  );
}

/** Alias for the button-style wishlist control. */
export function WishlistButton(props: Omit<WishlistToggleProps, 'variant'>): ReactElement | null {
  return <WishlistToggle {...props} variant="button" />;
}
