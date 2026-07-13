'use client';

import { useEffect, useId, useState, type ReactElement, type ReactNode } from 'react';

import { cn } from '../utils/cn';

export interface SearchFilterDrawerProps {
  triggerLabel?: string;
  title?: string;
  activeCount?: number;
  children: ReactNode;
  className?: string;
}

/** Mobile filter drawer — React owns open/close; filter links own URL state. */
export function SearchFilterDrawer({
  triggerLabel = 'Filters',
  title = 'Refine',
  activeCount = 0,
  children,
  className,
}: SearchFilterDrawerProps): ReactElement {
  const [open, setOpen] = useState(false);
  const titleId = useId();

  useEffect(() => {
    if (!open) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = previous;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [open]);

  return (
    <div className={cn('lg:hidden', className)}>
      <button
        type="button"
        className="inline-flex min-h-[2.75rem] items-center gap-2 border border-ink/15 px-4 text-xs uppercase tracking-luxe text-ink transition-colors hover:border-gold"
        onClick={() => setOpen(true)}
        aria-haspopup="dialog"
        aria-expanded={open}
      >
        {triggerLabel}
        {activeCount > 0 ? (
          <span className="inline-flex h-5 min-w-5 items-center justify-center bg-ink px-1.5 text-[0.65rem] text-ivory">
            {activeCount}
          </span>
        ) : null}
      </button>

      {open ? (
        <div className="fixed inset-0 z-50" role="dialog" aria-modal="true" aria-labelledby={titleId}>
          <button
            type="button"
            className="absolute inset-0 bg-ink/45"
            aria-label="Close filters"
            onClick={() => setOpen(false)}
          />
          <div
            className={cn(
              'absolute inset-y-0 right-0 flex w-full max-w-md flex-col bg-ivory shadow-2xl',
              'motion-safe:animate-fade-up motion-reduce:animate-none',
            )}
          >
            <div className="flex items-center justify-between border-b border-ink/10 px-5 py-4">
              <h2 id={titleId} className="font-serif text-2xl font-light text-ink">
                {title}
              </h2>
              <button
                type="button"
                className="text-xs uppercase tracking-luxe text-muted transition-colors hover:text-ink"
                onClick={() => setOpen(false)}
              >
                Close
              </button>
            </div>
            <div className="flex-1 overflow-y-auto px-5 py-6">{children}</div>
            <div className="border-t border-ink/10 px-5 py-4">
              <button
                type="button"
                className="w-full border border-ink bg-ink px-4 py-3 text-xs uppercase tracking-luxe text-ivory transition-colors hover:bg-charcoal"
                onClick={() => setOpen(false)}
              >
                View results
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
