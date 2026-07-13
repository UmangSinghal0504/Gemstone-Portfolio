'use client';

import type { ReactElement } from 'react';

import { CmsImage } from '../media/CmsImage';
import { ButtonLink } from '../primitives/Button';
import { cn } from '../utils/cn';
import { useComparisonOptional } from './ComparisonContext';
import { COMPARE_MAX } from './compare-state';

/** Fixed bottom tray — visible when at least one gemstone is selected. */
export function StickyComparisonBar({ className }: { className?: string }): ReactElement | null {
  const comparison = useComparisonOptional();
  if (!comparison || comparison.count === 0) return null;

  return (
    <div
      className={cn(
        'fixed inset-x-0 bottom-0 z-50 border-t border-ink/10 bg-ivory/95 shadow-[0_-8px_30px_rgba(0,0,0,0.08)] backdrop-blur-md',
        'motion-safe:animate-fade-up motion-reduce:animate-none',
        className,
      )}
      role="region"
      aria-label="Gemstone comparison tray"
    >
      <div className="mx-auto flex max-w-7xl flex-col gap-4 px-4 py-4 sm:px-6 lg:flex-row lg:items-center lg:justify-between lg:px-8">
        <div className="flex min-w-0 flex-1 items-center gap-3 overflow-x-auto pb-1 lg:pb-0">
          <p className="shrink-0 text-xs uppercase tracking-luxe text-muted">
            Compare {comparison.count}/{COMPARE_MAX}
          </p>
          {comparison.items.map((item) => (
            <div
              key={item.id}
              className="flex shrink-0 items-center gap-3 border border-ink/10 bg-cream/40 py-1.5 pl-1.5 pr-3"
            >
              <div className="h-12 w-12 overflow-hidden bg-cream">
                <CmsImage asset={item.featuredImage} className="h-full w-full object-cover" sizes="48px" />
              </div>
              <div className="min-w-0">
                <p className="max-w-[9rem] truncate font-serif text-sm font-light text-ink">{item.name}</p>
                {item.categoryName ? (
                  <p className="text-[0.65rem] uppercase tracking-luxe text-muted">{item.categoryName}</p>
                ) : null}
              </div>
              <button
                type="button"
                className="text-[0.65rem] uppercase tracking-luxe text-muted transition-colors hover:text-ink"
                onClick={() => comparison.remove(item.id)}
                aria-label={`Remove ${item.name} from comparison`}
              >
                Remove
              </button>
            </div>
          ))}
        </div>

        <div className="flex shrink-0 flex-wrap items-center gap-3">
          <button
            type="button"
            className="text-xs uppercase tracking-luxe text-muted transition-colors hover:text-ink"
            onClick={comparison.clear}
          >
            Clear All
          </button>
          <ButtonLink
            href={comparison.compareHref}
            variant="secondary"
            size="md"
            className={cn(comparison.count < 2 && 'pointer-events-none opacity-50')}
            aria-disabled={comparison.count < 2}
          >
            Compare
          </ButtonLink>
        </div>
      </div>
    </div>
  );
}
