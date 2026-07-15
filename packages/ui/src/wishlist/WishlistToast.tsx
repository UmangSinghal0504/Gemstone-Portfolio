'use client';

import type { ReactElement } from 'react';

import { cn } from '../utils/cn';
import { useWishlistOptional } from './WishlistContext';

/** Luxury toast for wishlist add / remove feedback. */
export function WishlistToastHost({ className }: { className?: string }): ReactElement | null {
  const wishlist = useWishlistOptional();
  if (!wishlist?.toast) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className={cn(
        'fixed bottom-28 left-1/2 z-[60] w-[min(28rem,calc(100%-2rem))] -translate-x-1/2 border border-gold/40 bg-ink px-5 py-4 text-center shadow-lg',
        'motion-safe:animate-fade-up motion-reduce:animate-none',
        className,
      )}
    >
      <p className="text-xs uppercase tracking-luxe text-gold">Wishlist</p>
      <p className="mt-2 font-serif text-base font-light leading-relaxed text-ivory">
        {wishlist.toast.message}
      </p>
      <button
        type="button"
        className="mt-3 text-[0.65rem] uppercase tracking-luxe text-ivory/70 transition-colors hover:text-gold"
        onClick={wishlist.dismissToast}
      >
        Dismiss
      </button>
    </div>
  );
}
