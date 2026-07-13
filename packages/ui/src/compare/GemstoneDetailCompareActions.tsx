'use client';

import type { ReactElement } from 'react';

import type { GemstoneDto } from '@gemstone/contracts';

import { Container } from '../layout/Container';
import { CompareToggle } from './CompareToggle';

export interface GemstoneDetailCompareActionsProps {
  gemstone: GemstoneDto;
}

/**
 * Compare affordance for gemstone detail — sits above the existing detail composition
 * without redesigning GemstoneDetailPage.
 */
export function GemstoneDetailCompareActions({
  gemstone,
}: GemstoneDetailCompareActionsProps): ReactElement {
  return (
    <div className="border-b border-ink/10 bg-cream/50">
      <Container as="div" className="flex flex-wrap items-center justify-between gap-4 py-4">
        <p className="text-xs uppercase tracking-luxe text-muted">Private comparison</p>
        <CompareToggle gemstone={gemstone} variant="button" className="min-w-[12rem]" />
      </Container>
    </div>
  );
}
