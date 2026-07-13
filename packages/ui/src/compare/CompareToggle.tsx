'use client';

import type { ReactElement } from 'react';

import type { GemstoneCardDto } from '@gemstone/contracts';

import { Button } from '../primitives/Button';
import { cn } from '../utils/cn';
import { useComparisonOptional } from './ComparisonContext';

export interface CompareToggleProps {
  gemstone: Pick<GemstoneCardDto, 'id' | 'slug' | 'name' | 'featuredImage' | 'categoryName'>;
  variant?: 'checkbox' | 'button';
  className?: string;
}

/** Add / remove a gemstone from the comparison tray. */
export function CompareToggle({
  gemstone,
  variant = 'checkbox',
  className,
}: CompareToggleProps): ReactElement | null {
  const comparison = useComparisonOptional();
  if (!comparison) return null;

  const selected = comparison.isSelected(gemstone.id);

  if (variant === 'button') {
    return (
      <Button
        type="button"
        variant={selected ? 'primary' : 'outline'}
        size="lg"
        className={cn('min-w-[14rem]', className)}
        aria-pressed={selected}
        onClick={() => comparison.toggle(gemstone)}
      >
        {selected ? 'In comparison' : 'Compare'}
      </Button>
    );
  }

  return (
    <label
      className={cn(
        'mt-4 inline-flex cursor-pointer items-center gap-2 text-xs uppercase tracking-luxe text-muted transition-colors hover:text-ink',
        selected && 'text-ink',
        className,
      )}
    >
      <input
        type="checkbox"
        className="peer sr-only"
        checked={selected}
        onChange={() => comparison.toggle(gemstone)}
      />
      <span
        className={cn(
          'inline-flex h-4 w-4 items-center justify-center border transition-colors',
          selected ? 'border-ink bg-ink text-ivory' : 'border-ink/30 bg-transparent',
        )}
        aria-hidden
      >
        {selected ? (
          <svg width="10" height="10" viewBox="0 0 12 12" fill="none">
            <path d="M2 6.5L4.5 9L10 3" stroke="currentColor" strokeWidth="1.5" />
          </svg>
        ) : null}
      </span>
      Compare
    </label>
  );
}
