'use client';

import type { ReactElement, ReactNode } from 'react';

import {
  ComparisonProvider,
  ComparisonToastHost,
  StickyComparisonBar,
  useComparisonOptional,
  cn,
} from '@gemstone/ui';

function ComparisonShellInner({ children }: { children: ReactNode }): ReactElement {
  const comparison = useComparisonOptional();
  const pad = comparison && comparison.count > 0;

  return (
    <>
      <div className={cn(pad && 'pb-28')}>{children}</div>
      <StickyComparisonBar />
      <ComparisonToastHost />
    </>
  );
}

export interface ComparisonShellProps {
  children: ReactNode;
}

/** Client shell for comparison tray + toast across public site routes. */
export function ComparisonShell({ children }: ComparisonShellProps): ReactElement {
  return (
    <ComparisonProvider>
      <ComparisonShellInner>{children}</ComparisonShellInner>
    </ComparisonProvider>
  );
}
