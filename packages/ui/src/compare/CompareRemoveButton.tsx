'use client';

import type { ReactElement } from 'react';

import { useComparisonOptional } from './ComparisonContext';
import { buildCompareHref } from './compare-state';

export interface CompareRemoveButtonProps {
  gemstoneId: string;
  gemstoneSlug: string;
}

/** Removes a gemstone from comparison and refreshes the compare URL. */
export function CompareRemoveButton({
  gemstoneId,
  gemstoneSlug,
}: CompareRemoveButtonProps): ReactElement {
  const comparison = useComparisonOptional();

  const onRemove = () => {
    if (!comparison) return;
    const nextSlugs = comparison.items
      .filter((item) => item.id !== gemstoneId && item.slug !== gemstoneSlug)
      .map((item) => item.slug);
    comparison.remove(gemstoneId);
    window.location.assign(buildCompareHref(nextSlugs));
  };

  return (
    <button
      type="button"
      onClick={onRemove}
      className="min-h-[2.25rem] border border-transparent px-4 text-[0.7rem] uppercase tracking-luxe text-muted transition-colors hover:text-ink"
    >
      Remove
    </button>
  );
}
