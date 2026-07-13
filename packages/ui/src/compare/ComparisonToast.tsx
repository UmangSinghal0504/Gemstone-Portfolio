'use client';

import type { ReactElement } from 'react';

import { cn } from '../utils/cn';
import { useComparisonOptional } from './ComparisonContext';

/** Luxury toast for comparison limit and feedback. */
export function ComparisonToastHost({ className }: { className?: string }): ReactElement | null {
  const comparison = useComparisonOptional();
  if (!comparison?.toast) return null;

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
      <p className="text-xs uppercase tracking-luxe text-gold">Comparison</p>
      <p className="mt-2 font-serif text-base font-light leading-relaxed text-ivory">
        {comparison.toast.message}
      </p>
      <button
        type="button"
        className="mt-3 text-[0.65rem] uppercase tracking-luxe text-ivory/70 transition-colors hover:text-gold"
        onClick={comparison.dismissToast}
      >
        Dismiss
      </button>
    </div>
  );
}
