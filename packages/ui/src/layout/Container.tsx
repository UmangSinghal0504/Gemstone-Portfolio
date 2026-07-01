import type { ReactElement, ReactNode } from 'react';

import { cn } from '../utils/cn';

export interface ContainerProps {
  children: ReactNode;
  className?: string;
  as?: 'div' | 'main' | 'section';
}

/** Max-width page container for public site layouts. */
export function Container({
  children,
  className,
  as: Tag = 'div',
}: ContainerProps): ReactElement {
  return (
    <Tag className={cn('mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8', className)}>{children}</Tag>
  );
}
