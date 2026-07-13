'use client';

import { useEffect, useRef, type ReactElement } from 'react';

import type { GemstoneDto } from '@gemstone/contracts';

import { ComparePageView } from './ComparePageView';
import { useComparisonOptional } from './ComparisonContext';
import { parseCompareSlugs } from './compare-state';

export interface ComparePageClientProps {
  gemstones: GemstoneDto[];
  /** Raw `g` search param from the URL. */
  urlSlugs?: string;
}

/** Syncs URL ↔ localStorage once, then renders the comparison matrix. */
export function ComparePageClient({ gemstones, urlSlugs }: ComparePageClientProps): ReactElement {
  const comparison = useComparisonOptional();
  const synced = useRef(false);
  const slugsFromUrl = parseCompareSlugs(urlSlugs);

  useEffect(() => {
    if (!comparison?.ready || synced.current) return;
    synced.current = true;

    if (slugsFromUrl.length === 0) {
      if (comparison.items.length > 0) {
        window.location.replace(comparison.compareHref);
      }
      return;
    }

    if (gemstones.length > 0) {
      comparison.replaceAll(gemstones);
    }
  }, [comparison, gemstones, slugsFromUrl.length]);

  return <ComparePageView gemstones={gemstones} />;
}
